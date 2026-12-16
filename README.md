# Smart DEX AI Trader

Multi-chain DEX market scanner and paper-trading research bot.

## Current status
This repository contains an early TypeScript scaffold. It is **paper mode only**: it does not sign wallets, submit swaps, or execute live trades. No profitability or predictive accuracy is claimed.

## Goals
- Discover newly created token pairs across supported chains.
- Score liquidity, volume, activity, momentum, and available safety signals.
- Keep strategy scoring separate from risk controls.
- Add Telegram controls, persistent memory, data adapters, and backtesting in later milestones.

Target chains: TON, Solana, Ethereum, BNB Chain, Base, Arbitrum, and Polygon.

## Safety
- Never commit Telegram bot tokens, API secrets, wallet private keys, or seed phrases.
- Never send private keys or seed phrases through Telegram or chat.
- Low unit price does not imply undervaluation; consider circulating supply, market cap, FDV, liquidity, holder concentration, and sellability.
- Market data may be delayed, incomplete, manipulated, or unavailable.
- Paper-trading results do not predict future returns.

## Requirements
- Node.js 20+

## Quick start
```bash
npm install
npm run typecheck
npm run dev
```

The initial demo uses synthetic sample data and needs no API credentials.

## Provisional scoring weights
- Liquidity: 25%
- 24-hour volume: 25%
- Safety signals: 25%
- Buyer/seller activity: 15%
- Momentum: 10%

These are initial research weights and must be validated with historical data; they are not investment recommendations.

## Roadmap
1. Core types, scoring, and risk guard.
2. Live market-data adapters with timestamps and source attribution.
3. Owner-restricted Telegram bot and alerts.
4. Persistent database and audit history.
5. Backtesting and paper-trading simulator.
6. Security review before any separately approved live-trading feature.
