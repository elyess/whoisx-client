# TLD Fetchers: Enhanced IANA and RDAP Data Sources

## Goals

- **Relocate and enhance IANA fetcher** from `scripts/build/scrape-iana.ts` to `scripts/tlds/fetchIanaTlds.ts`
- **Create RDAP bootstrap fetcher** at `scripts/tlds/fetchRdapBootstrap.ts`  
- **Add comprehensive caching** with raw data preservation in `scripts/.cache/`
- **Enable offline mode** for CI/CD and development workflows
- **Provide CI-friendly logging** with timestamps, ETags, and staleness detection

## Non-Goals

- Replace the existing generator pipeline architecture
- Change the shared schema used by `src/tlds/generator/`
- Modify WHOIS server discovery or verification logic

## Data Sources

### IANA TLD Alpha List
- **URL**: `https://data.iana.org/TLD/tlds-alpha-by-domain.txt`
- **Format**: Plain text, one TLD per line, comments start with `#`
- **Cache**: `scripts/.cache/iana.json`

### IANA RDAP Bootstrap Registry  
- **URL**: `https://data.iana.org/rdap/dns.json`
- **Format**: JSON with `services` array of `[tldPatterns[], rdapUrls[]]`
- **Cache**: `scripts/.cache/rdap-bootstrap.json`

## Cache File Metadata Schema

All cache files use a consistent envelope format:

```json
{
  "meta": {
    "url": "https://data.iana.org/TLD/tlds-alpha-by-domain.txt",
    "etag": "\"abc123\"",
    "lastModified": "Wed, 21 Oct 2015 07:28:00 GMT", 
    "fetchedAt": "2024-01-15T10:30:00.000Z",
    "status": 200,
    "cachePath": "scripts/.cache/iana.json"
  },
  "body": "# Raw response data as string or parsed JSON"
}
```

**Status Values**:
- `200`: Fresh fetch from network
- `304`: Not modified (conditional request)  
- `"offline"`: Loaded from cache in offline mode

## CLI Flags

Both fetcher scripts support:

| Flag | Description |
|------|-------------|
| `--offline` | Use only cached files, no network requests |
| `--force` | Ignore ETags/Last-Modified, force re-download |
| `--print` | Print mapped output to stdout (debugging) |
| `--out <path>` | Write mapped JSON to specified path |
| `--help` | Show usage information |

## Expected Log Format

Single-line summary for CI parsing:

**IANA Alpha TLDs**:
```
IANA_ALPHA_TLDS fetchedAt=2024-01-15T10:30:00.000Z etag="abc123" lastModified="Wed, 21 Oct 2015 07:28:00 GMT" status=200 count=1500 cache=scripts/.cache/iana.json
```

**RDAP Bootstrap**:
```  
IANA_RDAP_BOOTSTRAP fetchedAt=2024-01-15T10:30:00.000Z etag="def456" lastModified="Thu, 22 Oct 2015 08:15:00 GMT" status=304 tlds=800 cache=scripts/.cache/rdap-bootstrap.json
```

## Integration Points

### With `scripts/generate-tlds.ts`
- Add `--offline` flag to propagate to fetch helpers
- Optionally call fetchers as child processes unless `--skip-fetch` provided
- Continue using `src/tlds/generator/sources/iana.ts` as the primary interface

### With `src/tlds/generator/fetch.ts`
- Extend `fetchWithCache()` with offline support and new cache format
- Add utilities: `ensureDir()`, `readCache()`, `writeCache()`
- Maintain backward compatibility with existing pipeline

## Cache Repository Policy

**Recommendation**: Commit both canonical cache files (`iana.json`, `rdap-bootstrap.json`) for deterministic offline builds.

**`.gitignore` Configuration**:
```
# Allow specific cache files
!scripts/.cache/iana.json
!scripts/.cache/rdap-bootstrap.json
# Ignore everything else in cache directory
scripts/.cache/*
```

## CI Considerations

### Staleness Detection
```bash
# Refresh caches and capture logs
npm run fetch:tlds:iana 2>&1 | grep IANA_ALPHA_TLDS
npm run fetch:tlds:rdap 2>&1 | grep IANA_RDAP_BOOTSTRAP

# Test offline mode works
npm run fetch:tlds:iana:offline
npm run fetch:tlds:rdap:offline
```

### Cache Age Monitoring
Optional script `scripts/tlds/print-cache-metadata.ts`:
- Read cache metadata and print age in hours
- Exit non-zero if older than `TLD_CACHE_MAX_AGE_HOURS` (default: 168 = 1 week)

## Usage Examples

```bash
# Fetch fresh data
npm run fetch:tlds:iana
npm run fetch:tlds:rdap

# Use offline mode
npm run fetch:tlds:iana:offline
npm run fetch:tlds:rdap:offline

# Force refresh ignoring ETags
npm run fetch:tlds:iana -- --force

# Debug output
npm run fetch:tlds:iana -- --print
npm run fetch:tlds:rdap -- --print --out debug-rdap.json

# Run full pipeline with offline fetching
npm run generate:tlds -- --offline
```

## Troubleshooting

### Cache Miss in Offline Mode
```
Error: Cache not found: scripts/.cache/iana.json (offline mode)
```
**Solution**: Run online fetcher first or check if cache files were committed.

### Stale Cache Detection
```
IANA_ALPHA_TLDS ... status=offline count=1500 cache=scripts/.cache/iana.json
```
**Solution**: Cache is older than expected. Run `--force` to refresh.

### ETag Validation Failed
```
Warning: ETag validation failed, using cached data
```
**Solution**: Normal for development. Run `--force` if fresh data is required.

## File Locations

- **Cache Directory**: `scripts/.cache/`
- **IANA Cache**: `scripts/.cache/iana.json`  
- **RDAP Cache**: `scripts/.cache/rdap-bootstrap.json`
- **IANA Fetcher**: `scripts/tlds/fetchIanaTlds.ts`
- **RDAP Fetcher**: `scripts/tlds/fetchRdapBootstrap.ts`