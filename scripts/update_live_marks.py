#!/usr/bin/env python3
"""Refresh open share and option paper-trade marks from Yahoo Finance."""

from __future__ import annotations

import argparse
import json
import math
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import yfinance as yf

ROOT = Path(__file__).resolve().parents[1]
SHARES_PATH = ROOT / "public" / "data" / "paper-trades.json"
OPTIONS_PATH = ROOT / "public" / "data" / "options-paper-trades.json"
EASTERN = ZoneInfo("America/New_York")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Update live paper-trade marks")
    parser.add_argument("--output", required=True, help="Path to write live-marks.json")
    parser.add_argument("--shares", default=str(SHARES_PATH))
    parser.add_argument("--options", default=str(OPTIONS_PATH))
    return parser.parse_args()


def load_json(path: Path) -> dict[str, Any]:
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def as_float(value: Any) -> float | None:
    if value is None:
        return None
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    if math.isnan(number) or math.isinf(number):
        return None
    return number


def round2(value: float) -> float:
    return round(value + 0.0, 2)


def round4(value: float) -> float:
    return round(value + 0.0, 4)


def market_state(now: datetime | None = None) -> str:
    current = (now or datetime.now(EASTERN)).astimezone(EASTERN)
    if current.weekday() >= 5:
        return "closed"
    minutes = current.hour * 60 + current.minute
    if 4 * 60 <= minutes < 9 * 60 + 30:
        return "pre_market"
    if 9 * 60 + 30 <= minutes < 16 * 60:
        return "open"
    if 16 * 60 <= minutes < 20 * 60:
        return "after_hours"
    return "closed"


def last_close(history: Any) -> float | None:
    if history is None or getattr(history, "empty", True):
        return None
    closes = history["Close"].dropna()
    if closes.empty:
        return None
    return as_float(closes.iloc[-1])


def latest_price(ticker: str) -> float:
    instrument = yf.Ticker(ticker)
    try:
        fast = instrument.fast_info
        for key in ("last_price", "lastPrice", "regular_market_price", "regularMarketPrice"):
            value = None
            if isinstance(fast, dict):
                value = fast.get(key)
            else:
                value = getattr(fast, key, None)
                if value is None and hasattr(fast, "get"):
                    value = fast.get(key)
            price = as_float(value)
            if price and price > 0:
                return price
    except Exception:
        pass

    for period, interval in (("1d", "1m"), ("5d", "5m"), ("5d", "1d")):
        try:
            price = last_close(instrument.history(period=period, interval=interval, auto_adjust=False))
            if price and price > 0:
                return price
        except Exception:
            continue
    raise RuntimeError(f"No usable price for {ticker}")


def option_row(ticker: str, expiration: str, strike: float, option_type: str, contract_symbol: str | None) -> Any:
    instrument = yf.Ticker(ticker)
    expirations = list(instrument.options or [])
    chosen = expiration if expiration in expirations else None
    if chosen is None:
        raise RuntimeError(f"Expiration {expiration} not listed for {ticker}")
    chain = instrument.option_chain(chosen)
    frame = chain.calls if option_type.lower().startswith("c") else chain.puts
    if contract_symbol and "contractSymbol" in frame.columns:
        matched = frame[frame["contractSymbol"] == contract_symbol]
        if not matched.empty:
            return matched.iloc[0]
    matched = frame[(frame["strike"] - strike).abs() < 1e-6]
    if matched.empty:
        raise RuntimeError(f"No {option_type} {strike} {expiration} for {ticker}")
    return matched.iloc[0]


def share_cost_basis(trade: dict[str, Any]) -> float:
    shares = as_float(trade.get("shares")) or 0.0
    entry = as_float(trade.get("entry_price")) or 0.0
    explicit = as_float(trade.get("cost_basis") or trade.get("cost_basis_usd"))
    if explicit and explicit > 0:
        return explicit
    sized = as_float(trade.get("position_size_usd"))
    if sized and sized > 0:
        return sized
    return shares * entry


def mark_share(trade: dict[str, Any]) -> dict[str, Any]:
    ticker = str(trade["ticker"])
    shares = as_float(trade.get("shares")) or 0.0
    entry = as_float(trade.get("entry_price")) or 0.0
    stop = as_float(trade.get("stop_price")) or 0.0
    cost_basis = share_cost_basis(trade)
    stale = False
    try:
        current_price = latest_price(ticker)
    except Exception as exc:
        print(f"share {trade.get('id')} {ticker}: {exc}", file=sys.stderr)
        current_price = as_float(trade.get("current_price")) or entry
        stale = True

    market_value = shares * current_price
    unrealized = market_value - cost_basis
    unrealized_pct = (unrealized / cost_basis * 100.0) if cost_basis else 0.0
    risk = entry - stop
    r_multiple = ((current_price - entry) / risk) if risk else 0.0
    return {
        "id": trade["id"],
        "ticker": ticker,
        "current_price": round4(current_price),
        "market_value": round2(market_value),
        "cost_basis": round2(cost_basis),
        "unrealized_pnl": round2(unrealized),
        "unrealized_pnl_pct": round2(unrealized_pct),
        "r_multiple": round2(r_multiple),
        "stale": stale,
    }


def fallback_option_mid(trade: dict[str, Any]) -> float:
    return as_float(trade.get("current_mid")) or as_float(trade.get("entry_mid")) or 0.0


def mark_option(trade: dict[str, Any]) -> dict[str, Any]:
    ticker = str(trade["ticker"])
    contracts = as_float(trade.get("contracts")) or 0.0
    cost_basis = as_float(trade.get("cost_basis_usd")) or 0.0
    stale = False
    bid = as_float(trade.get("current_bid"))
    ask = as_float(trade.get("current_ask"))
    last_price = as_float(trade.get("current_last"))
    implied_volatility = as_float(trade.get("current_iv"))
    open_interest = as_float(trade.get("current_oi"))
    volume = as_float(trade.get("current_volume"))
    underlying_price = as_float(trade.get("current_underlying"))
    current_mid = fallback_option_mid(trade)
    quote_source = str(trade.get("quote_source") or "bundled")

    try:
        row = option_row(
            ticker,
            str(trade["expiration"]),
            float(trade["strike"]),
            str(trade.get("option_type") or "call"),
            trade.get("contract_symbol"),
        )
        bid = as_float(row.get("bid"))
        ask = as_float(row.get("ask"))
        last_price = as_float(row.get("lastPrice"))
        implied_volatility = as_float(row.get("impliedVolatility"))
        open_interest = as_float(row.get("openInterest"))
        volume = as_float(row.get("volume"))
        try:
            underlying_price = latest_price(ticker)
        except Exception:
            underlying_price = as_float(trade.get("current_underlying"))

        if bid and bid > 0 and ask and ask > 0:
            current_mid = (bid + ask) / 2.0
            quote_source = "mid"
        elif last_price and last_price > 0:
            current_mid = last_price
            quote_source = "last"
        else:
            current_mid = fallback_option_mid(trade)
            quote_source = "fallback"
            stale = True
    except Exception as exc:
        print(f"option {trade.get('id')} {ticker}: {exc}", file=sys.stderr)
        stale = True
        quote_source = "stale"

    market_value = contracts * 100.0 * current_mid
    unrealized = market_value - cost_basis
    unrealized_pct = (unrealized / cost_basis * 100.0) if cost_basis else 0.0
    r_multiple = unrealized_pct / 40.0
    return {
        "id": trade["id"],
        "ticker": ticker,
        "contract_symbol": trade.get("contract_symbol"),
        "current_mid": round4(current_mid),
        "bid": None if bid is None else round4(bid),
        "ask": None if ask is None else round4(ask),
        "last_price": None if last_price is None else round4(last_price),
        "implied_volatility": None if implied_volatility is None else round4(implied_volatility),
        "open_interest": None if open_interest is None else int(open_interest),
        "volume": None if volume is None else int(volume),
        "underlying_price": None if underlying_price is None else round4(underlying_price),
        "market_value": round2(market_value),
        "cost_basis": round2(cost_basis),
        "unrealized_pnl": round2(unrealized),
        "unrealized_pnl_pct": round2(unrealized_pct),
        "r_multiple": round2(r_multiple),
        "quote_source": quote_source,
        "stale": stale,
    }


def summarize(marks: list[dict[str, Any]]) -> dict[str, float]:
    total_cost = sum(as_float(mark.get("cost_basis")) or 0.0 for mark in marks)
    total_market_value = sum(as_float(mark.get("market_value")) or 0.0 for mark in marks)
    total_unrealized = total_market_value - total_cost
    avg_r = (sum(as_float(mark.get("r_multiple")) or 0.0 for mark in marks) / len(marks)) if marks else 0.0
    return {
        "total_cost": round2(total_cost),
        "total_market_value": round2(total_market_value),
        "total_unrealized_pnl": round2(total_unrealized),
        "total_unrealized_pnl_pct": round2((total_unrealized / total_cost * 100.0) if total_cost else 0.0),
        "avg_r": round2(avg_r),
    }


def main() -> int:
    args = parse_args()
    shares_file = load_json(Path(args.shares))
    options_file = load_json(Path(args.options))

    share_marks = [mark_share(trade) for trade in shares_file.get("trades", []) if trade.get("status") == "OPEN"]
    option_marks = [mark_option(trade) for trade in options_file.get("trades", []) if trade.get("status") == "OPEN"]

    payload = {
        "updated_at_iso": datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
        "market_state": market_state(),
        "shares": {
            "trades": share_marks,
            "summary": summarize(share_marks),
        },
        "options": {
            "trades": option_marks,
            "summary": summarize(option_marks),
        },
    }

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")

    stale_shares = sum(1 for mark in share_marks if mark["stale"])
    stale_options = sum(1 for mark in option_marks if mark["stale"])
    print(
        f"Wrote {output} · {len(share_marks)} shares ({stale_shares} stale) · "
        f"{len(option_marks)} options ({stale_options} stale) · {payload['market_state']}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
