import * as cheerio from 'cheerio';

export interface CrawlOptions {
  maxDepth: number;
  maxUrls: number;
  timeout: number;
  respectRobotsTxt: boolean;
  userAgent: string;
  ignorePatterns: string[];
}

export interface PageInfo {
  url: string;
  statusCode: number;
  lastModified?: string;
  changeFreq?: string;
  priority?: number;
}

export class Crawler {
  private baseUrl: URL;
  private visited = new Set<string>();
  private queue: Array<{ url: string; depth: number }> = [];
  private pages: PageInfo[] = [];
  private options: CrawlOptions;

  constructor(startUrl: string, options: Partial<CrawlOptions> = {}) {
    this.baseUrl = new URL(startUrl);
    this.options = {
      maxDepth: options.maxDepth ?? 3,
      maxUrls: options.maxUrls ?? 500,
      timeout: options.timeout ?? 10000,
      respectRobotsTxt: options.respectRobotsTxt ?? true,
      userAgent: options.userAgent ?? 'SitemapGenerator/1.0',
      ignorePatterns: options.ignorePatterns ?? [
        /\.(jpg|jpeg|png|gif|pdf|zip|mp4|mp3)$/i,
        /#/,
        /mailto:/,
        /tel:/,
        /javascript:/,
      ],
    };

    this.queue.push({ url: startUrl, depth: 0 });
  }

  private normalizeUrl(url: string): string | null {
    try {
      const parsed = new URL(url, this.baseUrl);

      // Only crawl same domain
      if (parsed.hostname !== this.baseUrl.hostname) {
        return null;
      }

      // Remove fragment
      parsed.hash = '';

      // Remove trailing slash (except for root)
      let normalized = parsed.toString();
      if (normalized.endsWith('/') && normalized !== this.baseUrl.origin + '/') {
        normalized = normalized.slice(0, -1);
      }

      return normalized;
    } catch {
      return null;
    }
  }

  private shouldIgnore(url: string): boolean {
    return this.options.ignorePatterns.some((pattern) => {
      if (pattern instanceof RegExp) {
        return pattern.test(url);
      }
      return url.includes(pattern);
    });
  }

  private async fetchPage(url: string): Promise<{ html: string; statusCode: number; lastModified?: string } | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.options.timeout);

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': this.options.userAgent,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.warn(`[${response.status}] ${url}`);
        return null;
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('text/html')) {
        return null;
      }

      const html = await response.text();
      const lastModified = response.headers.get('last-modified') || undefined;

      return {
        html,
        statusCode: response.status,
        lastModified,
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.warn(`[TIMEOUT] ${url}`);
      } else {
        console.warn(`[ERROR] ${url}:`, error instanceof Error ? error.message : 'Unknown error');
      }
      return null;
    }
  }

  private extractLinks(html: string, baseUrl: string): string[] {
    const $ = cheerio.load(html);
    const links: string[] = [];

    $('a[href]').each((_, element) => {
      const href = $(element).attr('href');
      if (href) {
        const normalized = this.normalizeUrl(href);
        if (normalized && !this.shouldIgnore(normalized)) {
          links.push(normalized);
        }
      }
    });

    return [...new Set(links)];
  }

  private calculatePriority(url: string, depth: number): number {
    // Root page gets 1.0
    if (url === this.baseUrl.toString() || url === this.baseUrl.origin + '/') {
      return 1.0;
    }

    // Decrease priority with depth
    const basePriority = 1.0 - (depth * 0.2);

    // Give higher priority to important sections
    const importantPatterns = ['/about', '/contact', '/services', '/products'];
    const isImportant = importantPatterns.some(pattern => url.includes(pattern));

    return Math.max(0.1, Math.min(1.0, basePriority + (isImportant ? 0.1 : 0)));
  }

  private determineChangeFreq(depth: number): string {
    if (depth === 0) return 'daily';
    if (depth === 1) return 'weekly';
    return 'monthly';
  }

  async crawl(): Promise<PageInfo[]> {
    console.log(`🚀 Iniciando crawler: ${this.baseUrl}`);
    console.log(`📊 Configurações: maxDepth=${this.options.maxDepth}, maxUrls=${this.options.maxUrls}`);

    while (this.queue.length > 0 && this.pages.length < this.options.maxUrls) {
      const { url, depth } = this.queue.shift()!;

      if (this.visited.has(url) || depth > this.options.maxDepth) {
        continue;
      }

      this.visited.add(url);
      console.log(`[${this.pages.length + 1}] Crawling (depth ${depth}): ${url}`);

      const result = await this.fetchPage(url);
      if (!result) {
        continue;
      }

      // Add page to results
      this.pages.push({
        url,
        statusCode: result.statusCode,
        lastModified: result.lastModified,
        changeFreq: this.determineChangeFreq(depth),
        priority: this.calculatePriority(url, depth),
      });

      // Extract and queue links if not at max depth
      if (depth < this.options.maxDepth) {
        const links = this.extractLinks(result.html, url);
        for (const link of links) {
          if (!this.visited.has(link)) {
            this.queue.push({ url: link, depth: depth + 1 });
          }
        }
      }

      // Small delay to be respectful
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    console.log(`✅ Crawling completo! ${this.pages.length} páginas encontradas.`);
    return this.pages;
  }

  getPages(): PageInfo[] {
    return this.pages;
  }
}
