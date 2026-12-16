import {
  getLatestTokenProfiles,
  getPairsByToken,
  mapDexPair,
} from "./providers/dexscreener.js";
import { scorePair } from "./scoring.js";
import { checkPaperTradeRisk } from "./risk.js";

const MAX_PROFILES = 12;
const CONCURRENCY = 3;

type Profile = {
  chainId?: string;
  tokenAddress?: string;
  url?: string;
};

async function main() {
  const profiles = await getLatestTokenProfiles();
  const unique = new Map<string, Profile>();

  for (const profile of profiles as Profile[]) {
    if (!profile.chainId || !profile.tokenAddress) continue;
    const key = `${profile.chainId.toLowerCase()}:${profile.tokenAddress.toLowerCase()}`;
    if (!unique.has(key)) unique.set(key, profile);
    if (unique.size >= MAX_PROFILES) break;
  }

  const queue = [...unique.values()];
  const candidates: Array<{
    pair: ReturnType<typeof mapDexPair> extends infer T ? Exclude<T, null> : never;
    score: ReturnType<typeof scorePair>;
    risk: ReturnType<typeof checkPaperTradeRisk>;
    profileUrl?: string;
  }> = [];
  const errors: string[] = [];
  let cursor = 0;

  async function worker() {
    while (cursor < queue.length) {
      const profile = queue[cursor++];
      if (!profile?.chainId || !profile.tokenAddress) continue;

      try {
        const rawPairs = await getPairsByToken(profile.chainId, profile.tokenAddress);
        for (const rawPair of rawPairs) {
          try {
            const pair = mapDexPair(rawPair);
            if (!pair) continue;

            const score = scorePair(pair);
            const risk = checkPaperTradeRisk(pair, score, {
              minLiquidityUsd: 10_000,
              maxPairAgeHours: 72,
              maxPriceImpactPct: 2,
              minScore: 45,
            });

            candidates.push({
              pair,
              score,
              risk,
              ...(profile.url ? { profileUrl: profile.url } : {}),
            });
          } catch (error) {
            errors.push(`${profile.chainId}: ${error instanceof Error ? error.message : String(error)}`);
          }
        }
      } catch (error) {
        errors.push(`${profile.chainId}/${profile.tokenAddress}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker()),
  );

  candidates.sort((a, b) => b.score.total - a.score.total);

  console.log("LATEST TOKEN PROFILE SCAN");
  console.log({
    profilesReceived: profiles.length,
    profilesChecked: queue.length,
    pairsFound: candidates.length,
    errors: errors.length,
  });

  console.log("TOP CANDIDATES (READ-ONLY)");
  console.dir(candidates.slice(0, 10), { depth: null });

  if (errors.length) {
    console.log("NON-FATAL LOOKUP ERRORS");
    console.dir(errors.slice(0, 10), { depth: null });
  }

  console.log("READ-ONLY SCAN: no wallet, signing, or transaction execution.");
}

main().catch((error: unknown) => {
  console.error("New-token scan failed:", error);
  process.exitCode = 1;
});
