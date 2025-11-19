# sitemap-generator

🗺️ **CLI Node.js para varrer sites e gerar sitemap.xml automaticamente.**

## 📋 Descrição

Sitemap Generator é uma ferramenta de linha de comando que faz crawling de um site, segue links internos e gera um sitemap.xml válido com informações de prioridade, frequência de atualização e última modificação.

## 🚀 Características

- ✅ Crawler recursivo com controle de profundidade
- ✅ Geração de sitemap.xml no formato padrão
- ✅ Configuração de prioridade automática baseada em profundidade
- ✅ Detecção automática de frequência de mudança
- ✅ Respeita limites configuráveis (max URLs, max depth)
- ✅ Ignora padrões customizáveis (imagens, PDFs, etc.)
- ✅ Timeout configurável por requisição
- ✅ User-agent customizável
- ✅ Estatísticas detalhadas
- ✅ Escape correto de caracteres XML
- ✅ CLI interativa com Commander.js

## 🛠️ Stack

- **Runtime**: Node.js 22 LTS
- **Parser HTML**: Cheerio
- **CLI**: Commander.js
- **Build**: TypeScript + tsx
- **Package Manager**: pnpm

## 📦 Instalação

### Com Make

```bash
make install
make build
```

### Sem Make

```bash
pnpm install
pnpm run build
```

## 🎯 Uso

### Uso Básico

```bash
# Gerar sitemap do site
node dist/index.js https://example.com

# Ou após build
./dist/index.js https://example.com
```

### Opções Avançadas

```bash
# Especificar arquivo de saída
node dist/index.js https://example.com -o meu-sitemap.xml

# Controlar profundidade máxima
node dist/index.js https://example.com -d 5

# Limitar número de URLs
node dist/index.js https://example.com -m 1000

# Configurar timeout (ms)
node dist/index.js https://example.com -t 15000

# Ignorar padrões específicos
node dist/index.js https://example.com --ignore "/admin" "/api"

# User agent customizado
node dist/index.js https://example.com --user-agent "MeuBot/1.0"

# Ver todas as opções
node dist/index.js --help
```

## 📋 Opções Completas

```
Usage: sitemap-gen [options] <url>

Gerador de sitemap.xml através de crawling

Arguments:
  url                          URL base do site para crawlear

Options:
  -V, --version                output the version number
  -o, --output <file>          Arquivo de saída (default: "sitemap.xml")
  -d, --max-depth <number>     Profundidade máxima do crawler (default: "3")
  -m, --max-urls <number>      Número máximo de URLs (default: "500")
  -t, --timeout <ms>           Timeout por requisição (ms) (default: "10000")
  --ignore <patterns...>       Padrões de URL para ignorar
  --user-agent <agent>         User agent customizado (default: "SitemapGenerator/1.0")
  --no-robots                  Não respeitar robots.txt
  -h, --help                   display help for command
```

## 🧪 Exemplos Práticos

### Exemplo 1: Site Pequeno

```bash
node dist/index.js https://meublog.com.br -d 2 -m 100 -o blog-sitemap.xml
```

Resultado:
```
🚀 Iniciando crawler: https://meublog.com.br
📊 Configurações: maxDepth=2, maxUrls=100
[1] Crawling (depth 0): https://meublog.com.br
[2] Crawling (depth 1): https://meublog.com.br/sobre
[3] Crawling (depth 1): https://meublog.com.br/posts/artigo-1
...
✅ Crawling completo! 45 páginas encontradas.

✅ Sitemap gerado com sucesso!
📄 Arquivo: /path/to/blog-sitemap.xml
📊 Total de URLs: 45

📋 Estatísticas:
   daily: 1
   weekly: 12
   monthly: 32
```

### Exemplo 2: E-commerce Grande

```bash
node dist/index.js https://loja.com.br \
  -d 4 \
  -m 2000 \
  --ignore "/cart" "/checkout" "/account" \
  -o loja-sitemap.xml
```

### Exemplo 3: Desenvolvimento Local

```bash
node dist/index.js http://localhost:3000 -d 2 -m 50 -o local-sitemap.xml
```

## 📄 Formato do Sitemap Gerado

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2025-01-15T10:30:00.000Z</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://example.com/sobre</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <!-- ... mais URLs ... -->
</urlset>
```

## ⚙️ Configuração de Prioridade

O crawler calcula prioridade automaticamente:

- **Página inicial**: 1.0
- **Profundidade 1**: ~0.8
- **Profundidade 2**: ~0.6
- **Profundidade 3+**: ~0.4 ou menos
- **URLs importantes** (com `/about`, `/contact`, `/services`, `/products`): +0.1 bonus

## 🕐 Frequência de Mudança

- **Profundidade 0** (homepage): daily
- **Profundidade 1**: weekly
- **Profundidade 2+**: monthly

## 🐳 Docker

```bash
# Build da imagem
make docker-build

# Rodar e gerar sitemap
docker run --rm -v $(pwd):/output sitemap-generator https://example.com -o /output/sitemap.xml

# Com opções
docker run --rm -v $(pwd):/output sitemap-generator \
  https://example.com \
  -d 5 \
  -m 1000 \
  -o /output/sitemap.xml
```

## 📁 Estrutura do Projeto

```
sitemap-generator/
├── src/
│   ├── index.ts          # CLI principal (Commander)
│   ├── crawler.ts        # Lógica de crawling
│   └── sitemap.ts        # Geração do XML
├── package.json
├── tsconfig.json
├── Dockerfile
├── Makefile
├── .env.example
└── README.md
```

## 🔍 Como Funciona

1. **Inicialização**: Recebe URL base e opções
2. **Fila de URLs**: Começa com URL raiz na fila
3. **Crawling**: Para cada URL na fila:
   - Faz requisição HTTP
   - Extrai links com Cheerio
   - Normaliza URLs (remove fragmentos, trailing slashes)
   - Filtra apenas mesmo domínio
   - Ignora padrões configurados
   - Adiciona novos links à fila
4. **Limitação**: Para quando atingir max URLs ou max depth
5. **Geração**: Cria XML com todas as páginas encontradas

## 📊 Padrões Ignorados por Padrão

- Imagens: `.jpg`, `.jpeg`, `.png`, `.gif`
- Documentos: `.pdf`, `.zip`
- Mídia: `.mp4`, `.mp3`
- Fragmentos: `#`
- Protocolos: `mailto:`, `tel:`, `javascript:`

## 🧪 Testes

```bash
make test
# ou
pnpm run test
```

## 📝 Limitações

- Não processa JavaScript (só HTML estático)
- Não executa robots.txt ainda (flag existe mas não implementado)
- Delay fixo de 100ms entre requisições (evitar sobrecarga)
- Não segue redirecionamentos 3xx automáticamente
- Não suporta autenticação

## 🗺️ Roadmap

- [ ] Implementar respeito ao robots.txt
- [ ] Suportar sitemap index (múltiplos sitemaps)
- [ ] Adicionar modo incremental (atualizar sitemap existente)
- [ ] Detecção de mudanças por hash de conteúdo
- [ ] Gerar também robots.txt
- [ ] Modo paralelo (crawl múltiplas URLs simultaneamente)
- [ ] Exportar também em formato JSON
- [ ] Integração com Google Search Console API

## 💡 Dicas de Uso

### Validar Sitemap Gerado

```bash
# Usar ferramenta online
open https://www.xml-sitemaps.com/validate-xml-sitemap.html

# Ou validar localmente com xmllint
xmllint --noout sitemap.xml && echo "✅ XML válido"
```

### Submeter para Google

```bash
# Via Search Console UI
# ou ping direto
curl "http://www.google.com/ping?sitemap=https://seusite.com/sitemap.xml"
```

### Automatizar Geração

```bash
# Cron job (diariamente às 3h)
0 3 * * * cd /path/to/site && node /path/to/sitemap-generator/dist/index.js https://seusite.com -o /var/www/html/sitemap.xml
```

## 📄 Licença

MIT License - veja [LICENSE](LICENSE)

## 🤝 Contribuindo

1. Faça fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request
