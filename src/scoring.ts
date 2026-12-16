import type { SafetySignals, ScoreBreakdown, TokenPair } from "./types.js";

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));
const logScale = (n: number, reference: number) =>
  n > 0 ? clamp((Math.log10(n + 1) / Math.log10(reference + 1)) * 100) : 0;

export function scorePair(pair: TokenPair, safety: SafetySignals = {}): ScoreBreakdown {
  const warnings: string[] = [];
  const liquidity = logScale(pair.liquidityUsd ?? 0, 100_000);
  const volume = logScale(pair.volume24hUsd ?? 0, 250_000);

  let safetyScore = 50;
  if (safety.contractVerified === true) safetyScore += 15;
  if (safety.contractVerified === false) safetyScore -= 20;
  if (safety.sellabilityChecked === true) safetyScore += 10;

  for (const [risk, penalty] of [
    [safety.honeypotRisk, 35],
    [safety.ownerPrivilegesRisk, 20],
    [safety.holderConcentrationRisk, 20],
  ] as const) {
    if (risk === "high") safetyScore -= penalty;
    if (risk === "medium") safetyScore -= penalty / 2;
    if (risk === "unknown") warnings.push("A safety signal is unknown.");
  }
  safetyScore = clamp(safetyScore);

  const buys = pair.buys24h ?? 0;
  const sells = pair.sells24h ?? 0;
  const activity = buys + sells > 0
    ? clamp((Math.min(buys, sells) / Math.max(buys, sells)) * 100)
    : 0;
  const momentum = clamp(50 + (pair.priceChange24hPct ?? 0) * 2);

  if ((pair.liquidityUsd ?? 0) < 10_000) warnings.push("Low liquidity: exit risk may be high.");
  if ((pair.volume24hUsd ?? 0) <= 0) warnings.push("24-hour volume is missing or zero.");
  if (safety.honeypotRisk === "high") warnings.push("High honeypot-risk signal.");
  if (safety.contractVerified !== true) warnings.push("Contract verification has not been confirmed.");
  if (safety.sellabilityChecked !== true) warnings.push("Sellability has not been independently checked.");
  if (!pair.marketCapUsd && !pair.fdvUsd) warnings.push("Market cap and FDV are unavailable.");

  const total = liquidity * 0.25 + volume * 0.25 + safetyScore * 0.25
    + activity * 0.15 + momentum * 0.10;

  return {
    total: Math.round(clamp(total) * 100) / 100,
    liquidity: Math.round(liquidity),
    volume: Math.round(volume),
    safety: Math.round(safetyScore),
    activity: Math.round(activity),
    momentum: Math.round(momentum),
    warnings,
  };
}
