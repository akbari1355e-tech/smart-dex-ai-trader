import { scorePair } from "./scoring.js";
import { checkPaperTradeRisk } from "./risk.js";
import type { TokenPair } from "./types.js";

const demoPair: TokenPair = {
  chain: "base",
  dexId: "demo-dex",
  pairAddress: "DEMO_PAIR_ADDRESS",
  baseToken: { address: "DEMO_TOKEN", symbol: "DEMO", name: "Demo Token" },
  quoteToken: { address: "DEMO_USDC", symbol: "USDC" },
  priceUsd: 0.012,
  liquidityUsd: 42_000,
  volume24hUsd: 78_000,
  priceChange24hPct: 8.5,
  buys24h: 180,
  sells24h: 130,
  marketCapUsd: 1_200_000,
  fdvUsd: 2_000_000,
  pairCreatedAt: Date.now() - 2 * 3_600_000,
  source: "synthetic-demo-data",
  observedAt: Date.now(),
};

const score = scorePair(demoPair, {
  contractVerified: true,
  honeypotRisk: "unknown",
  ownerPrivilegesRisk: "unknown",
  holderConcentrationRisk: "unknown",
  sellabilityChecked: false,
});
const risk = checkPaperTradeRisk(demoPair, score, {
  minLiquidityUsd: 10_000,
  maxPairAgeHours: 72,
  maxPriceImpactPct: 2,
  minScore: 45,
});

console.log("Smart DEX AI Trader — PAPER MODE");
console.log({ pair: demoPair, score, risk });
console.log("Synthetic demo only. No live orders are sent.");
