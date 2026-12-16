export interface GeckoPoolAttributes {
  address?: string;
  name?: string;
  pool_created_at?: string | null;
  base_token_price_usd?: string | null;
  quote_token_price_usd?: string | null;
  reserve_in_usd?: string | null;
  volume_usd?: Record<string, string | null>;
  price_change_percentage?: Record<string, string | null>;
  transactions?: Record<string, { buys?: number; sells?: number }>;
  fdv_usd?: string | null;
  market_cap_usd?: string | null;
}

export interface GeckoPoolResponse {
  data?: {
    id?: string;
    type?: string;
    attributes?: GeckoPoolAttributes;
    relationships?: Record<string, unknown>;
  };
  included?: Array<{ id?: string; type?: string; attributes?: Record<string, unknown> }>;
}

const BASE = "https://api.geckoterminal.com/api/v2";
const API_VERSION = "20230203";

export async function getPool(
  network: string,
  poolAddress: string,
): Promise<GeckoPoolResponse> {
  const safeNetwork = encodeURIComponent(network);
  const safeAddress = encodeURIComponent(poolAddress);
  const response = await fetch(
    `${BASE}/networks/${safeNetwork}/pools/${safeAddress}?include=base_token,quote_token,dex`,
    {
      headers: {
        accept: `application/json;version=${API_VERSION}`,
      },
      signal: AbortSignal.timeout(12_000),
    },
  );
  if (!response.ok) {
    throw new Error(`GeckoTerminal HTTP ${response.status}`);
  }
  return response.json() as Promise<GeckoPoolResponse>;
}

export function summarizePool(response: GeckoPoolResponse) {
  const a = response.data?.attributes;
  if (!a) throw new Error("GeckoTerminal response did not contain pool attributes.");

  return {
    poolAddress: a.address ?? response.data?.id ?? "unknown",
    poolName: a.name ?? "unknown",
    createdAt: a.pool_created_at ?? null,
    baseTokenPriceUsd: numberOrNull(a.base_token_price_usd),
    quoteTokenPriceUsd: numberOrNull(a.quote_token_price_usd),
    liquidityUsd: numberOrNull(a.reserve_in_usd),
    volume24hUsd: numberOrNull(a.volume_usd?.h24),
    priceChange24hPct: numberOrNull(a.price_change_percentage?.h24),
    buys24h: a.transactions?.h24?.buys ?? null,
    sells24h: a.transactions?.h24?.sells ?? null,
    fdvUsd: numberOrNull(a.fdv_usd),
    marketCapUsd: numberOrNull(a.market_cap_usd),
    source: "geckoterminal",
    observedAt: new Date().toISOString(),
  };
}

function numberOrNull(value: string | null | undefined): number | null {
  if (value == null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
