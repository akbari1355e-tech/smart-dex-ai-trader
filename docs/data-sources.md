# Market data sources

## DEX Screener
Base URL: https://api.dexscreener.com

Implemented public endpoints:
- `GET /token-profiles/latest/v1` — latest token profiles (60 requests/minute).
- `GET /token-profiles/recent-updates/v1` — recently updated profiles (60 requests/minute).
- `GET /token-pairs/v1/{chainId}/{tokenAddress}` — pools for a token (300 requests/minute).
- `GET /latest/dex/pairs/{chainId}/{pairId}` — pair lookup (300 requests/minute).
- `GET /latest/dex/search?q={query}` — pair search (300 requests/minute).

Official reference: https://docs.dexscreener.com/api/reference

## GeckoTerminal
Base URL: https://api.geckoterminal.com/api/v2

Implemented endpoint:
- `GET /networks/{network}/pools/{address}?include=base_token,quote_token,dex`

The adapter requests API version `20230203` through the Accept header. Public API availability and rate limits may vary; current documentation indicates approximately 10 requests/minute and responses cached for around one minute.

Official reference: https://api.geckoterminal.com/docs/index.html

## BNB Smart Chain example
- GeckoTerminal network ID: `bsc`
- DEX Screener chain ID: `bsc`
- Pool: `0x7f51bbf34156ba802deb0e38b7671dc4fa32041d`

Run:
```bash
npm run scan:pool
```

The scan is read-only. Data from either provider is not a contract audit and does not establish that a token is safe or sellable.
