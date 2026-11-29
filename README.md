# Fiqh Reference – South Africa

**Four Sunni Madhhabs.** A free South African Islamic educational initiative. Website: https://fiqhreference.org

This repository holds one Cloudflare Worker that serves both:
- **the website** (`public/`) at `https://fiqhreference.org`
- **the read-only MCP research server** at `https://fiqhreference.org/mcp`, used by Claude and ChatGPT

and the **Claude plugin** in `claude-plugin/`.

The server searches four Arabic encyclopaedias of fiqh (Hanafi, Maliki, Shafi‘i, Hanbali), retrieves original Arabic passages, and verifies quotations against the linked classical book pages. It reports printed and digital page numbers separately.

## Tools

| Tool | Purpose |
|---|---|
| `search_fiqh` | Search one madhhab's encyclopaedia index (Arabic terms) |
| `compare_madhhabs` | Same search across several madhhabs in parallel |
| `retrieve_arabic_passage` | Full Arabic text of an entry, with book and page link |
| `verify_quotation` | Exact match against encyclopaedia and linked book page; returns printed and digital pages |
| `check_source_availability` | Reachability of each source |

All tools are read-only (`readOnlyHint: true`). There is no authentication and no personal data, and queries are not stored.

## Develop

```bash
npm install
npm test        # unit, protocol and security tests
npm run dev     # http://127.0.0.1:8787  (website) and /mcp (server)
```

## Deploy

Pushing to `main` deploys automatically through Cloudflare Workers Builds. For an emergency stop, set `SERVICE_DISABLED` to `true` (Cloudflare dashboard → Worker → Settings → Variables) or in `wrangler.toml`. To roll back, use Cloudflare dashboard → Worker → Deployments → roll back to the previous version.

## Data and privacy

The server sends only Arabic search terms, entry IDs and quotations to itself, and fetches public pages from the four encyclopaedia sites and ketabonline.com. It stores no queries, and caches public source files for up to 15 minutes. See https://fiqhreference.org/privacy.

## Credits

With thanks to the original developers of the Arabic Encyclopaedias of Fiqh (used with permission). Research beta, not a substitute for a qualified Mufti.

Licence: MIT for this repository's code. Source texts belong to their respective rights holders.
