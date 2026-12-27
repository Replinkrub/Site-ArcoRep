# Site institucional ARCO · descoberta em buscas
A revisão parte da v70, preserva a calculadora (página e componente idênticos à v69 publicada) e não modifica Mercos ou acesso interno.
- Sitemap com páginas públicas e representadas ativas, sem parâmetros, rotas internas ou URLs de checkout de terceiros. Ao adicionar/remover marcas ou páginas, atualizar a lista se necessário e rodar `node scripts/check-search-discovery.mjs --write`.
- Robots permite rastrear as páginas públicas sem bloqueio específico a Googlebot, Bingbot, OAI-SearchBot ou outros robôs de busca. As rotas comercial e de API ficam fora do rastreamento. Não substituir autenticação por robots.txt.
- URLs canônicas nas páginas institucionais (não alterar calculadora), título local na home e dados estruturados da organização e do site com dados públicos verificáveis.
- No Google Search Console, usar uma propriedade com o prefixo da URL do Site, verificar titularidade e enviar sitemap.xml. Publicar o sitemap não confirma indexação, posição ou citação. Não usar ping antigo de sitemap ou ferramenta de indexação fora do seu escopo.
