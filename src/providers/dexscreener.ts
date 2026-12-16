import type { TokenPair } from "../types.js";

const BASE = "https://api.dexscreener.com";

export interface DexTokenProfile {
  url?: string;
  chainId?: string;
  tokenAddress?: string;
  icon?: string;
  header?: string | null;
  description?: string | null;
  links?: Array<{ type?: string | null; label?: string | null; url: string }> | null;
}

interface DexPairResponse {
  schemaVersion?: string;
  pairs?: DexPair[] | null;
}

interface DexPair {
  chainId?: string;
  dexId?: string;
  url?: string;
  pairAddress?: string;
  baseToken?: { address?: string; name?: string; symbol?: string };
  quoteToken?: { address?: string; name?: string; symbol?: string };
  priceUsd?: string | null;
  txns?: Record<string, { buys?: number; sells?: number }>;
  volume?: Record<string, number>;
  priceChange?: Record<string, number> | null;
  liquidity?: { usd?: number | null } | null;
  fdv?: number | null;
  marketCap?: number | null;
  pairCreatedAt?: number | null;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`DEX Screener HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

export async function getLatestTokenProfiles(): Promise<DexTokenProfile[]> {
  return getJson<DexTokenProfile[]>("/token-profiles/latest/v1");
}

export async function getRecentTokenProfileUpdates(): Promise<DexTokenProfile[]> {
  return getJson<DexTokenProfile[]>("/token-profiles/recent-updates/v1");
}

export async function getPairsByToken(
  chainId: string,
  tokenAddress: string,
): Promise<DexPair[]> {
  const chain = encodeURIComponent(chainId);
  const address = encodeURIComponent(tokenAddress);
  return getJson<DexPair[]>(`/token-pairs/v1/${chain}/${address}`);
}

export async function getPairByAddress(
  chainId: string,
  pairAddress: string,
): Promise<DexPair[]> {
  const chain = encodeURIComponent(chainId);
  const address = encodeURIComponent(pairAddress);
  const result = await getJson<DexPairResponse>(
    `/latest/dex/pairs/${chain}/${address}`,
  );
  return result.pairs ?? [];
}

export async function searchPairs(query: string): Promise<DexPair[]> {
  const result = await getJson<DexPairResponse>(
    `/latest/dex/search?q=${encodeURIComponent(query)}`,
  );
  return result.pairs ?? [];
}

export function mapDexPair(pair: DexPair): TokenPair | null {
  if (
    !pair.chainId ||
    !pair.pairAddress ||
    !pair.baseToken?.address ||
    !pair.baseToken.symbol ||
    !pair.quoteToken?.address ||
    !pair.quoteToken.symbol
  ) return null;

  const h24 = pair.txns?.h24;
  return {
    chain: mapChain(pair.chainId),
    dexId: pair.dexId ?? "unknown",
    pairAddress: pair.pairAddress,
    baseToken: {
      address: pair.baseToken.address,
      symbol: pair.baseToken.symbol,
      ...(pair.baseToken.name ? { name: pair.baseToken.name } : {}),
    },
    quoteToken: {
      address: pair.quoteToken.address,
      symbol: pair.quoteToken.symbol,
    },
    ...(pair.priceUsd && Number.isFinite(Number(pair.priceUsd))
      ? { priceUsd: Number(pair.priceUsd) } : {}),
    ...(typeof pair.liquidity?.usd === "number"
      ? { liquidityUsd: pair.liquidity.usd } : {}),
    ...(typeof pair.volume?.h24 === "number"
      ? { volume24hUsd: pair.volume.h24 } : {}),
    ...(typeof pair.priceChange?.h24 === "number"
      ? { priceChange24hPct: pair.priceChange.h24 } : {}),
    ...(typeof h24?.buys === "number" ? { buys24h: h24.buys } : {}),
    ...(typeof h24?.sells === "number" ? { sells24h: h24.sells } : {}),
    ...(typeof pair.marketCap === "number" ? { marketCapUsd: pair.marketCap } : {}),
    ...(typeof pair.fdv === "number" ? { fdvUsd: pair.fdv } : {}),
    ...(typeof pair.pairCreatedAt === "number"
      ? { pairCreatedAt: pair.pairCreatedAt } : {}),
    source: "dexscreener",
    observedAt: Date.now(),
  };
}

function mapChain(chainId: string): TokenPair["chain"] {
  const id = chainId.toLowerCase();
  if (id === "bsc" || id === "bnb") return "bnb";
  if (id === "eth" || id === "ethereum") return "ethereum";
  if (id === "solana") return "solana";
  if (id === "ton") return "ton";
  if (id === "base") return "base";
  if (id === "arbitrum") return "arbitrum";
  if (id === "polygon") return "polygon";
  // Keep unsupported networks explicit rather than silently mislabeling them.
  throw new Error(`Unsupported chain for TokenPair model: ${chainId}`);
}
