export type Chain =
  | "ton" | "solana" | "ethereum" | "bnb"
  | "base" | "arbitrum" | "polygon";

export interface TokenPair {
  chain: Chain;
  dexId: string;
  pairAddress: string;
  baseToken: { address: string; symbol: string; name?: string };
  quoteToken: { address: string; symbol: string };
  priceUsd?: number;
  liquidityUsd?: number;
  volume24hUsd?: number;
  priceChange24hPct?: number;
  buys24h?: number;
  sells24h?: number;
  marketCapUsd?: number;
  fdvUsd?: number;
  pairCreatedAt?: number;
  source: string;
  observedAt: number;
}

export interface SafetySignals {
  contractVerified?: boolean;
  honeypotRisk?: "low" | "medium" | "high" | "unknown";
  ownerPrivilegesRisk?: "low" | "medium" | "high" | "unknown";
  holderConcentrationRisk?: "low" | "medium" | "high" | "unknown";
  sellabilityChecked?: boolean;
}

export interface ScoreBreakdown {
  total: number;
  liquidity: number;
  volume: number;
  safety: number;
  activity: number;
  momentum: number;
  warnings: string[];
}
