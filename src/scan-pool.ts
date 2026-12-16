import { getPool, summarizePool } from "./providers/geckoterminal.js";
import { getPairByAddress, mapDexPair } from "./providers/dexscreener.js";
import { scorePair } from "./scoring.js";
import { checkPaperTradeRisk } from "./risk.js";

const BSC_POOL = "0x7f51bbf34156ba802deb0e38b7671dc4fa32041d";

async function main() {
  const [geckoResult, dexPairs] = await Promise.allSettled([
    getPool("bsc", BSC_POOL),
    getPairByAddress("bsc", BSC_POOL),
  ]);

  if (geckoResult.status === "fulfilled") {
    console.log("GECKOTERMINAL POOL");
    console.dir(summarizePool(geckoResult.value), { depth: null });
  } else {
    console.error("GeckoTerminal lookup failed:", geckoResult.reason);
  }

  if (dexPairs.status === "fulfilled" && dexPairs.value.length > 0) {
    const pair = mapDexPair(dexPairs.value[0]!);
    if (pair) {
      const score = scorePair(pair);
      const risk = checkPaperTradeRisk(pair, score, {
        minLiquidityUsd: 10_000,
        maxPairAgeHours: 72,
        maxPriceImpactPct: 2,
        minScore: 45,
      });
      console.log("DEX SCREENER PAIR");
      console.dir({ pair, score, risk }, { depth: null });
    } else {
      console.log("DEX Screener returned a pair that could not be normalized.");
    }
  } else if (dexPairs.status === "fulfilled") {
    console.log("DEX Screener returned no pair for this address.");
  } else {
    console.error("DEX Screener lookup failed:", dexPairs.reason);
  }

  console.log("READ-ONLY SCAN: no wallet, signing, or transaction execution.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
