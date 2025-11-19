#!/usr/bin/env node

import { Command } from 'commander';
import { Crawler } from './crawler.js';
import { generateSitemap } from './sitemap.js';
import { writeFileSync } from 'fs';
import { resolve } from 'path';

const program = new Command();

program
  .name('sitemap-gen')
  .description('Gerador de sitemap.xml através de crawling')
  .version('1.0.0');

program
  .argument('<url>', 'URL base do site para crawlear')
  .option('-o, --output <file>', 'Arquivo de saída', 'sitemap.xml')
  .option('-d, --max-depth <number>', 'Profundidade máxima do crawler', '3')
  .option('-m, --max-urls <number>', 'Número máximo de URLs', '500')
  .option('-t, --timeout <ms>', 'Timeout por requisição (ms)', '10000')
  .option('--ignore <patterns...>', 'Padrões de URL para ignorar')
  .option('--user-agent <agent>', 'User agent customizado', 'SitemapGenerator/1.0')
  .option('--no-robots', 'Não respeitar robots.txt')
  .action(async (url: string, options) => {
    try {
      // Validate URL
      new URL(url);

      console.log('🗺️  Sitemap Generator\n');

      const crawler = new Crawler(url, {
        maxDepth: parseInt(options.maxDepth),
        maxUrls: parseInt(options.maxUrls),
        timeout: parseInt(options.timeout),
        respectRobotsTxt: options.robots,
        userAgent: options.userAgent,
        ignorePatterns: options.ignore || [],
      });

      const pages = await crawler.crawl();

      if (pages.length === 0) {
        console.error('❌ Nenhuma página encontrada!');
        process.exit(1);
      }

      const sitemap = generateSitemap(pages);
      const outputPath = resolve(options.output);

      writeFileSync(outputPath, sitemap, 'utf-8');

      console.log(`\n✅ Sitemap gerado com sucesso!`);
      console.log(`📄 Arquivo: ${outputPath}`);
      console.log(`📊 Total de URLs: ${pages.length}`);
      console.log(`\n📋 Estatísticas:`);

      // Group by change frequency
      const byChangeFreq = pages.reduce((acc, page) => {
        const freq = page.changeFreq || 'unknown';
        acc[freq] = (acc[freq] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      Object.entries(byChangeFreq).forEach(([freq, count]) => {
        console.log(`   ${freq}: ${count}`);
      });

      console.log(`\n💡 Dica: Valide seu sitemap em https://www.xml-sitemaps.com/validate-xml-sitemap.html`);
    } catch (error) {
      if (error instanceof Error) {
        console.error(`❌ Erro: ${error.message}`);
      } else {
        console.error('❌ Erro desconhecido');
      }
      process.exit(1);
    }
  });

program.parse();
