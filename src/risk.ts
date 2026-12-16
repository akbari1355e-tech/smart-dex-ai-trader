import type { ScoreBreakdown, TokenPair } from "./types.js";

export interface RiskLimits {
  minLiquidityUsd: number;
  maxPairAgeHours: number;
  maxPriceImpactPct: number;
  minScore: number;
}

export interface RiskDecision {
  allowedForPaperTrade: boolean;
  reasons: string[];
}

export function checkPaperTradeRisk(
  pair: TokenPair,
  score: ScoreBreakdown,
  limits: RiskLimits,
  estimatedPriceImpactPct = 0,
): RiskDecision {
  const reasons: string[] = [];
  if ((pair.liquidityUsd ?? 0) < limits.minLiquidityUsd) {
    reasons.push("Liquidity is below the configured minimum.");
  }
  if (score.total < limits.minScore) reasons.push("Score is below the configured minimum.");
  if (score.warnings.includes("Contract verification has not been confirmed.")) {
    reasons.push("Contract verification is required before paper trading.");
  }
  if (score.warnings.includes("Sellability has not been independently checked.")) {
    reasons.push("Independent sellability verification is required before paper trading.");
  }
  if (estimatedPriceImpactPct > limits.maxPriceImpactPct) {
    reasons.push("Estimated price impact exceeds the configured maximum.");
  }
  if (pair.pairCreatedAt === undefined) {
    reasons.push("Pair creation time is unknown.");
  } else {
    const ageHours = (Date.now() - pair.pairCreatedAt) / 3_600_000;
    if (ageHours > limits.maxPairAgeHours) reasons.push("Pair is older than the configured new-pair window.");
  }
  return { allowedForPaperTrade: reasons.length === 0, reasons };
}
