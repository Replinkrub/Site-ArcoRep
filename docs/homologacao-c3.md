# Home C3 da ARCO

A candidata de 22/12/2026 usa o site publicado na versão 71, identificada por `f1bfcd7`. A referência do GitHub é `Replinkrub/Site-ArcoRep` em `f4441bb`. As duas derivam da v65. A comparação considerou os objetos e modos de arquivo versionados nas duas origens.

| Comparação inicial | Arquivos | Decisão |
| --- | ---: | --- |
| Iguais | 328 | Manter. |
| Com diferenças | 19 | Usar a v71 para navegação, páginas e busca. Preservar as regras de exclusão, o README e o teste da conexão D1 do GitHub. Conservar a permissão de execução dos três scripts de shell. |
| Apenas no site | 15 | Manter as mudanças da jornada de compra, o material Cantagallo, a documentação e a indexação. Excluir o cache de compilação do TypeScript. |
| Apenas no GitHub | 6 | Preservar o histórico da exportação e a auditoria. Manter fora da vitrine os três arquivos da antiga imagem de exposição, já substituída na v71. |

## Vitrine

A nova home usa os componentes React em `components/storefront` e os arquivos de mídia do próprio site. A galeria, os catálogos PDF, as páginas das marcas, a calculadora e o atendimento continuam nas rotas anteriores. A busca não exige cadastro. As logos da home abrem as páginas das marcas. Os seis PDFs das cinco marcas ativas abrem sem identificação. A ArtMill oferece dois links. O atendimento é opcional. A página de cada marca permite consultar seus produtos e os itens dela na campanha vigente, quando houver.

O arquivo `lib/portfolio.json` contém uma seleção revisada. Em 22/12/2026, a consulta ao Mercos encontrou os 115 códigos nas respectivas representadas. Há quatro linhas adicionais sem código, sob consulta. As descrições de ADM Metais usam nomes comerciais curtos. Não há dados de clientes, preços, estoque ou tabelas comerciais nessa seleção. A correspondência de código e marca não certifica a situação ativa de um item. Não existe sincronização automática nesta entrega.

A lista fica no navegador e armazena só identificadores de produto. Os atalhos de acesso e cadastro usam os endereços definidos em `lib/catalog-data.ts`. A lista pode ser copiada ou incluída no texto do WhatsApp. Ela não se converte em carrinho nem em pedido. O formulário de atendimento continua sendo um canal separado de registro de contatos.

## Manutenção

O painel fica em `/comercial/campanhas`. O titular é definido pela variável de ambiente `ARCO_ADMIN_EMAIL`. A lista opcional `ARCO_CAMPAIGN_EDITORS` recebe e-mails de colaboradores separados por vírgulas. A autenticação do provedor e a autorização do servidor são necessárias. O papel de editor não dá acesso aos contatos. A homologação usa um projeto privado separado. Não copie a configuração de acesso da homologação para a produção.

A tabela `campaign_versions` é acrescentada pela migração 0002. Não há alteração de registros de contatos. O servidor resolve a última aprovação e omite os dados dos autores na home. Se o banco estiver indisponível, a seleção inicial reaparece e o painel não grava alterações. O titular pode devolver uma revisão, aprovar ou restaurar a campanha anterior. Cada transição registra uma nova versão. O servidor rejeita gravações desatualizadas.

Neste primeiro painel, os três produtos fotografados ficam vinculados à campanha. É possível editar quatro textos e escolher os demais itens até o limite de 20 produtos. Os destaques secundários e a troca das fotos continuam no código.

## Conferência antes da publicação

- Executar `node node_modules/typescript/bin/tsc --noEmit --incremental false`, `npm run lint`, os scripts `scripts/check-*.mjs` e a compilação. O teste `check-storefront.mjs` usa SQLite em memória e perfis simulados.
- Testar no ambiente privado o acesso do titular, a gravação do rascunho, a aprovação, a restauração e a permanência do conteúdo após recarregar. Conferir com um colaborador autorizado em ambiente controlado antes de liberar a equipe.
- Revisar os produtos que podem ser expostos, suas fotos e a atualização de itens desativados. Confirmar com uma conta autorizada o acesso do novo lojista e do cliente atual ao Mercos. Não concluir pedido comercial em teste.
- Confirmar a hospedagem definitiva, o domínio, o plano de cópia e restauração, o desempenho e o uso em aparelhos reais. Preservar os registros de e-mail. Submeter a versão à aprovação de Toni.
- Para produção, aplicar o código ao projeto original mantendo o manifesto e as variáveis daquele ambiente. A versão 71 é a referência de retorno. A restauração da vitrine no painel afeta a campanha do próprio ambiente, sem alterar outra instalação.

## Leitor móvel
O desenvolvimento e a compilação usam pdftoppm (Poppler no PATH) para gerar as páginas JPEG a partir dos PDFs ativos e sharp para medir as dimensões. O primeiro build gera as imagens em public/catalog/pages, ignoradas pelo Git e incluídas nos arquivos estáticos do deploy. Execute node scripts/catalog-pages.mjs após trocar PDFs e versione lib/catalog-pages.json. Use um novo nome de arquivo a cada edição.

## Desempenho móvel • 27/12/2026

Comparação da compilação local com a versão 3 de homologação (ee5d530). Tamanhos em bytes de arquivo, sem compressão HTTP. No navegador local, a 390 pixels e escala 1, os dois cartões da home usaram as versões de 480 px. Em maior densidade podem usar as de 800 px.

| Verificação | Antes | Agora |
| --- | ---: | ---: |
| Imagens distintas da home solicitadas sem carregamento adiado, incluindo pôster | 14 | 7 |
| Bytes dessas imagens a 390 px, escala 1 | 640385 | 179024 |
| JavaScript na marcação inicial da home, URLs únicas | 564034 | 518847 |
| Bytes das 127 páginas dos seis catálogos, leitura normal no celular | 28315351 | 11902266 |

Para reproduzir a comparação de imagens, somar os tamanhos dos arquivos distintos de imagens imediatas no HTML, selecionando o candidato adequado em srcSet e desconsiderando duplicação de preload. Não se trata do tráfego total de uma sessão. O navegador pode antecipar imagens próximas da área visível. As páginas de catálogo são carregadas sob demanda, sem baixar todas na entrada. Em telas de até 600 px com WebP, o leitor usa imagens de até 1000 px e mantém as JPEG originais para ampliação e o PDF para download.

A compilação regenera public/delivery e as variantes móveis via sharp. Execute node scripts/check-delivery.mjs para verificar os arquivos e versione lib/delivery-images.json quando os originais mudarem. Os nomes de arquivo de catálogo devem continuar contendo o prefixo do SHA-256 do PDF. As regras em public/_headers cobrem apenas arquivos estáticos. Não aplicar a páginas dinâmicas, contatos, autenticação ou respostas da API.

Antes do aceite de desempenho em campo, medir no Android e na rede do lojista o tempo de abertura, a troca de páginas e o retorno da lista. A simulação local não mede a latência da hospedagem.
