/**
 * HTTP Fetch Utilities with Caching, Retries, and Timeouts
 * 
 * Provides robust HTTP fetching with conditional requests, local caching,
 * and retry logic for the TLD data generator pipeline.
 */

import { createHash } from 'node:crypto';
import { promises as fs , existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

export interface FetchOptions {
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
  
  /** Maximum retry attempts (default: 3) */
  maxRetries?: number;
  
  /** Retry delay in milliseconds (default: 1000) */
  retryDelay?: number;
  
  /** Custom User-Agent header */
  userAgent?: string;
  
  /** Custom headers to include */
  headers?: Record<string, string>;
  
  /** Whether to use cache (default: true) */
  useCache?: boolean;
  
  /** Cache directory path (default: .cache/tlds) */
  cacheDir?: string;
  
  /** Force cache refresh even if not modified */
  forceRefresh?: boolean;
}

export interface FetchResult {
  /** Response body as string */
  data: string;
  
  /** HTTP status code */
  status: number;
  
  /** Response headers */
  headers: Record<string, string>;
  
  /** Whether data came from cache */
  fromCache: boolean;
  
  /** Cache file path if cached */
  cacheFile?: string;
  
  /** ETag from response/cache */
  etag: string;
  
  /** Last-Modified from response/cache */
  lastModified: string;
}

interface CacheEntry {
  url: string;
  data: string;
  status: number;
  headers: Record<string, string>;
  etag: string;
  lastModified: string;
  cachedAt: string;
  contentHash: string;
}

/**
 * New cache envelope format for standalone fetcher scripts
 */
export interface CacheEnvelope<T = string | any> {
  meta: {
    url: string;
    etag: string | null;
    lastModified: string | null;
    fetchedAt: string;
    status: number | 'offline';
    cachePath: string;
  };
  body: T;
}

/**
 * Options for enhanced fetch with cache envelope support
 */
export interface EnhancedFetchOptions extends FetchOptions {
  /** Custom cache file path */
  cachePath?: string;
  /** Offline mode - only use cached data */
  offline?: boolean;
  /** Response type for parsing body */
  responseType?: 'text' | 'json';
  /** Force refresh ignoring conditional headers */
  forceRefresh?: boolean;
}

const DEFAULT_OPTIONS: Required<FetchOptions> = {
  timeout: 30000,
  maxRetries: 3,
  retryDelay: 1000,
  userAgent: 'whoisx-client/1.0.0 TLD-Generator (+https://github.com/example/whoisx-client)',
  headers: {},
  useCache: true,
  cacheDir: '.cache/tlds',
  forceRefresh: false,
};

/**
 * Fetch URL with caching, conditional requests, and retries
 */
export async function fetchWithCache(url: string, options: FetchOptions = {}): Promise<FetchResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  // Ensure cache directory exists
  await ensureCacheDir(opts.cacheDir);
  
  const cacheFile = getCacheFilePath(url, opts.cacheDir);
  let cacheEntry: CacheEntry | null = null;
  
  // Try to load from cache
  if (opts.useCache && !opts.forceRefresh) {
    cacheEntry = await loadCacheEntry(cacheFile);
  }
  
  // Build request headers
  const requestHeaders: Record<string, string> = {
    'User-Agent': opts.userAgent,
    'Accept': 'text/plain, application/json, */*',
    'Accept-Encoding': 'gzip, deflate',
    ...opts.headers,
  };
  
  // Add conditional request headers if we have cached data
  if (cacheEntry && !opts.forceRefresh) {
    if (cacheEntry.etag) {
      requestHeaders['If-None-Match'] = cacheEntry.etag;
    }
    if (cacheEntry.lastModified) {
      requestHeaders['If-Modified-Since'] = cacheEntry.lastModified;
    }
  }
  
  // Attempt fetch with retries
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, {
        headers: requestHeaders,
        timeout: opts.timeout,
      });
      
      // Handle 304 Not Modified - return cached data
      if (response.status === 304 && cacheEntry) {
        return {
          data: cacheEntry.data,
          status: cacheEntry.status,
          headers: cacheEntry.headers,
          fromCache: true,
          cacheFile,
          etag: cacheEntry.etag || '',
          lastModified: cacheEntry.lastModified || '',
        };
      }
      
      // Handle successful response
      if (response.status >= 200 && response.status < 300) {
        const data = await response.text();
        const responseHeaders = headerObjectFromResponse(response);
        
        const result: FetchResult = {
          data,
          status: response.status,
          headers: responseHeaders,
          fromCache: false,
          cacheFile,
          etag: response.headers.get('etag') || '',
          lastModified: response.headers.get('last-modified') || '',
        };
        
        // Cache the successful response
        if (opts.useCache) {
          await saveCacheEntry(cacheFile, url, result);
        }
        
        return result;
      }
      
      // Handle error status codes
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry on certain errors
      if (isNonRetryableError(error as Error)) {
        break;
      }
      
      // Wait before retry (except on last attempt)
      if (attempt < opts.maxRetries) {
        await sleep(opts.retryDelay * (attempt + 1)); // Linear backoff
      }
    }
  }
  
  // All retries failed - return cached data if available
  if (cacheEntry) {
    console.warn(`Fetch failed for ${url}, using cached data from ${cacheEntry.cachedAt}`);
    return {
      data: cacheEntry.data,
      status: cacheEntry.status,
      headers: cacheEntry.headers,
      fromCache: true,
      cacheFile,
      etag: cacheEntry.etag || '',
      lastModified: cacheEntry.lastModified || '',
    };
  }
  
  // No cached data available, throw the last error
  throw new Error(`Failed to fetch ${url} after ${opts.maxRetries + 1} attempts: ${lastError?.message}`);
}

/**
 * Fetch with timeout support
 */
async function fetchWithTimeout(url: string, options: { headers: Record<string, string>; timeout: number }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeout);
  
  try {
    const response = await fetch(url, {
      headers: options.headers,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Generate cache file path for URL
 */
function getCacheFilePath(url: string, cacheDir: string): string {
  const hash = createHash('sha256').update(url).digest('hex').slice(0, 16);
  const filename = `${hash}.json`;
  return join(cacheDir, filename);
}

/**
 * Ensure cache directory exists
 */
async function ensureCacheDir(cacheDir: string): Promise<void> {
  try {
    await fs.mkdir(cacheDir, { recursive: true });
  } catch (error) {
    // Ignore if directory already exists
    if ((error as any).code !== 'EEXIST') {
      throw error;
    }
  }
}

/**
 * Load cache entry from disk
 */
async function loadCacheEntry(cacheFile: string): Promise<CacheEntry | null> {
  try {
    const content = await fs.readFile(cacheFile, 'utf-8');
    const entry = JSON.parse(content) as CacheEntry;
    
    // Validate cache entry structure
    if (!entry.url || !entry.data || !entry.cachedAt) {
      return null;
    }
    
    return entry;
  } catch (error) {
    // Cache miss or invalid cache file
    return null;
  }
}

/**
 * Save cache entry to disk
 */
async function saveCacheEntry(cacheFile: string, url: string, result: FetchResult): Promise<void> {
  const entry: CacheEntry = {
    url,
    data: result.data,
    status: result.status,
    headers: result.headers,
    etag: result.etag,
    lastModified: result.lastModified,
    cachedAt: new Date().toISOString(),
    contentHash: createHash('sha256').update(result.data).digest('hex'),
  };
  
  try {
    await fs.mkdir(dirname(cacheFile), { recursive: true });
    await fs.writeFile(cacheFile, JSON.stringify(entry, null, 2), 'utf-8');
  } catch (error) {
    console.warn(`Failed to save cache for ${url}:`, error);
    // Don't throw - caching is not critical
  }
}

/**
 * Convert Response headers to plain object
 */
function headerObjectFromResponse(response: Response): Record<string, string> {
  const headers: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });
  return headers;
}

/**
 * Check if error should not be retried
 */
function isNonRetryableError(error: Error): boolean {
  const message = error.message.toLowerCase();
  
  // DNS/network errors that won't resolve with retries
  const nonRetryablePatterns = [
    'enotfound',      // DNS resolution failed
    'econnrefused',   // Connection refused
    'invalid url',    // Malformed URL
    'http 400',       // Bad request
    'http 401',       // Unauthorized
    'http 403',       // Forbidden
    'http 404',       // Not found
    'http 410',       // Gone
  ];
  
  return nonRetryablePatterns.some(pattern => message.includes(pattern));
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Clear cache for a specific URL or entire cache directory
 */
export async function clearCache(urlOrCacheDir?: string, cacheDir: string = DEFAULT_OPTIONS.cacheDir): Promise<void> {
  if (urlOrCacheDir && urlOrCacheDir.startsWith('http')) {
    // Clear cache for specific URL
    const cacheFile = getCacheFilePath(urlOrCacheDir, cacheDir);
    try {
      await fs.unlink(cacheFile);
    } catch (error) {
      // Ignore if file doesn't exist
    }
  } else {
    // Clear entire cache directory
    const targetDir = urlOrCacheDir || cacheDir;
    try {
      await fs.rm(targetDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore if directory doesn't exist
    }
  }
}

/**
 * Get cache statistics
 */
export async function getCacheStats(cacheDir: string = DEFAULT_OPTIONS.cacheDir): Promise<{
  totalFiles: number;
  totalSize: number;
  oldestEntry: string | null;
  newestEntry: string | null;
}> {
  try {
    const files = await fs.readdir(cacheDir);
    let totalSize = 0;
    let oldestEntry: string | null = null;
    let newestEntry: string | null = null;
    
    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      
      const filePath = join(cacheDir, file);
      const stats = await fs.stat(filePath);
      totalSize += stats.size;
      
      const mtime = stats.mtime.toISOString();
      if (!oldestEntry || mtime < oldestEntry) {
        oldestEntry = mtime;
      }
      if (!newestEntry || mtime > newestEntry) {
        newestEntry = mtime;
      }
    }
    
    return {
      totalFiles: files.filter(f => f.endsWith('.json')).length,
      totalSize,
      oldestEntry,
      newestEntry,
    };
  } catch (error) {
    return {
      totalFiles: 0,
      totalSize: 0,
      oldestEntry: null,
      newestEntry: null,
    };
  }
}

/**
 * Ensure directory exists
 */
export async function ensureDir(dirPath: string): Promise<void> {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch (error: any) {
    if (error.code !== 'EEXIST') {
      throw error;
    }
  }
}

/**
 * Read cache envelope from disk
 */
export async function readCache<T = string>(cachePath: string): Promise<CacheEnvelope<T> | null> {
  try {
    if (!existsSync(cachePath)) {
      return null;
    }
    
    const content = await fs.readFile(cachePath, 'utf-8');
    const envelope = JSON.parse(content) as CacheEnvelope<T>;
    
    // Validate envelope structure
    if (!envelope.meta || typeof envelope.body === 'undefined') {
      console.warn(`Invalid cache envelope format in ${cachePath}`);
      return null;
    }
    
    return envelope;
  } catch (error) {
    console.warn(`Failed to read cache from ${cachePath}:`, error);
    return null;
  }
}

/**
 * Write cache envelope to disk
 */
export async function writeCache<T = string>(
  cachePath: string, 
  envelope: CacheEnvelope<T>
): Promise<void> {
  try {
    await ensureDir(dirname(cachePath));
    await fs.writeFile(cachePath, JSON.stringify(envelope, null, 2), 'utf-8');
  } catch (error) {
    console.warn(`Failed to write cache to ${cachePath}:`, error);
    throw error;
  }
}

/**
 * Enhanced fetch with cache envelope support and offline mode
 */
export async function fetchWithCacheEnvelope(
  url: string, 
  options: EnhancedFetchOptions = {}
): Promise<CacheEnvelope> {
  const { cachePath, offline, responseType = 'text', forceRefresh, ...fetchOpts } = options;
  
  if (!cachePath) {
    throw new Error('cachePath is required for fetchWithCacheEnvelope');
  }
  
  // Load existing cache
  const existingCache = await readCache(cachePath);
  
  // Offline mode - return cached data or fail
  if (offline) {
    if (!existingCache) {
      throw new Error(`Cache not found: ${cachePath} (offline mode)`);
    }
    
    return {
      meta: {
        ...existingCache.meta,
        status: 'offline',
        fetchedAt: new Date().toISOString(),
      },
      body: existingCache.body,
    };
  }
  
  // Build request headers
  const requestHeaders: Record<string, string> = {
    'User-Agent': fetchOpts.userAgent || DEFAULT_OPTIONS.userAgent,
    'Accept': responseType === 'json' ? 'application/json' : 'text/plain, */*',
    'Accept-Encoding': 'gzip, deflate',
    ...fetchOpts.headers,
  };
  
  // Add conditional request headers if we have cached data and not forcing refresh
  if (existingCache && !forceRefresh) {
    if (existingCache.meta.etag) {
      requestHeaders['If-None-Match'] = existingCache.meta.etag;
    }
    if (existingCache.meta.lastModified) {
      requestHeaders['If-Modified-Since'] = existingCache.meta.lastModified;
    }
  }
  
  try {
    const response = await fetchWithTimeout(url, {
      headers: requestHeaders,
      timeout: fetchOpts.timeout || DEFAULT_OPTIONS.timeout,
    });
    
    const now = new Date().toISOString();
    
    // Handle 304 Not Modified - return updated cache metadata
    if (response.status === 304 && existingCache) {
      const updatedEnvelope: CacheEnvelope = {
        meta: {
          ...existingCache.meta,
          status: 304,
          fetchedAt: now,
        },
        body: existingCache.body,
      };
      
      await writeCache(cachePath, updatedEnvelope);
      return updatedEnvelope;
    }
    
    // Handle successful response
    if (response.status >= 200 && response.status < 300) {
      const rawData = await response.text();
      let parsedBody: any = rawData;
      
      if (responseType === 'json') {
        try {
          parsedBody = JSON.parse(rawData);
        } catch (error) {
          throw new Error(`Invalid JSON response from ${url}: ${error}`);
        }
      }
      
      const envelope: CacheEnvelope = {
        meta: {
          url,
          etag: response.headers.get('etag') || null,
          lastModified: response.headers.get('last-modified') || null,
          fetchedAt: now,
          status: response.status,
          cachePath,
        },
        body: parsedBody,
      };
      
      await writeCache(cachePath, envelope);
      return envelope;
    }
    
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    
  } catch (error) {
    // On error, return cached data if available
    if (existingCache) {
      console.warn(`Fetch failed for ${url}, using cached data`);
      return {
        meta: {
          ...existingCache.meta,
          status: 'offline',
          fetchedAt: new Date().toISOString(),
        },
        body: existingCache.body,
      };
    }
    
    throw new Error(`Failed to fetch ${url}: ${(error as Error).message}`);
  }
}
