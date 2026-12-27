# ARCO · Auditoria de publicação e projeto da calculadora
**09/12/2026 · Site institucional · Base pública v69**

## O que ficou claro no fluxo

| Etapa | Leitura da auditoria | Tratamento no rascunho |
|---|---|---|
| Cheguei ao site | Catálogos, loja B2B e cadastro competem no topo. A proposta comercial precisa ser reconhecida sem ler o resto da página. | “Monte a seção de churrasco da sua loja”. Catálogos são para conhecer os produtos; loja B2B é para preço e pedido. |
| Primeira compra | Solicitar acesso não é ter a conta liberada. | Texto explica confirmação antes de consultar preços e pedir, sem prometer aprovação ou prazo. |
| Ajuda para montar o mix | No site público, “Pedir orientação” abriu Atendimento com “Montar o primeiro mix” selecionado. | O texto explica que o contato é registrado no formulário, mas o cliente ainda precisa enviar a mensagem no WhatsApp. |
| Catálogo e marcas | O site tem cinco representadas, buscas e catálogos. A navegação não é checkout. | Mantive o fluxo, os arquivos e a loja sem alterações. |
| Google | A home pública tem título e metadados de compartilhamento; não encontrei canonical explícito na home nem sitemap ou robots no código desta versão. | Não considerei a indexação aprovada: verificar resposta pública de sitemap/robots, endereço canônico e situação no Search Console, se “G” se referia ao Google. Não instalar tags por suposição. |
| Calculadora | A atual aplica um percentual informado ao preço de venda. Começa com imposto 0% e não usa regime, data, classificação do item ou operação. Manda o lojista ratear a caixa e o frete por fora. | Rascunho editorial informa que não há apuração fiscal e exige uma taxa explícita para calcular, inclusive se ela for zero. A interface nova está separada, em protótipo. |

## Projeto recomendado: duas perguntas, duas ferramentas

**1. “Quanto cobrar?” · precificação comercial.** O lojista informa caixa/lote ou unidade, quantidade vendável, custo e frete rateado. Informa a taxa efetiva orientada pela contabilidade, cartão e comissão se aplicáveis. Pode descobrir um preço para atingir uma margem ou testar a margem do preço da gôndola. A saída mostra preço por unidade, sobra antes das despesas fixas e margem. O detalhamento fica recolhido. Sem cadastro e sem enviar dados. Em fase seguinte, incluir histórico local optativo, cenários lado a lado e memória de cálculo copiável.

**2. “Quanto dá de IBS e CBS nesta operação?” · simulação fiscal.** Sem alíquota presumida. Antes de calcular: data, regime aplicável à operação (incluindo distinção de Simples por dentro e opção pelo regime regular quando aplicável), município de destino, operação, produto e classificação tributária confirmada, valores e componentes da base. Só pedir informações adicionais quando aquela operação exigir. Não adivinhar NCM/CST/cClassTrib pelo nome do item; oferecer seleção validada ou explicar o que falta. Cadastro e CNPJ não são necessários para uma demonstração. Créditos, regimes específicos e carga atual completa só entram quando tiverem escopo próprio validado; não usar diferença de débito da saída como “quanto vai pagar” ou “quanto vai economizar”.

**Como ligar as duas:** serviço versionado com os motores oficiais e as tabelas vigentes na data, mantendo o HTML apenas como interface. O retorno tem base, valores por tributo, regras, vigência e versão. Se o caso não estiver coberto, faltar dado ou o motor estiver indisponível, não exibir R$ 0,00. O simulador comercial apenas usa o cenário fiscal quando a integração preservar a base e o sentido daquele valor; não somar IBS/CBS manualmente a uma taxa comercial genérica que já possa incluí-los. Sem compartilhar NF, XML ou dados de cliente nesta primeira etapa.

**Por que versionar:** 2026 é ano de teste com dispensa condicionada ao cumprimento das obrigações aplicáveis; 2027 é outra etapa da transição e o tratamento varia por regime e operação. Não transformar previsão de alíquota em regra universal. Fontes: [Receita Federal — cronograma](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/entenda/entenda-a-reforma-tributaria-do-consumo), [Receita Federal — Simples Nacional](https://www8.receita.fazenda.gov.br/simplesnacional/arquivos/manual/roteiro%20da%20op%C3%A7%C3%A3o%20pelo%20simles%20nacional%20para%20o%20ano%20de%202027.pdf), [motor oficial do regime regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/main/README.md) e [motor oficial do Simples](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/main/README.md).

## Aceite antes de publicar

- **Textos e navegação:** v69 auditada em desktop, sem dados fictícios submetidos. No candidato, conferir no celular menu, compra, registro de uma solicitação de teste fora de produção e mensagem pronta no WhatsApp; validar links e imagens na versão candidata.
- **Precificação:** exemplo fictício: caixa de 12 por R$ 89,90 + R$ 10 de frete, 5% de taxa informada, 3% de despesas e margem de 25% → R$ 12,43 por unidade; a R$ 7,90, contribuição aproximada de −R$ 1,06 por unidade. Usar centavos no preço, conservar precisão no custo rateado e separar margem de markup. Bloquear taxa ausente e soma igual ou maior que 100%. Resultado arredondado de exibição não é apuração de documento fiscal.
- **Fiscal — não liberado:** confrontar com o motor oficial e amostras validadas pela contabilidade: operação interna em PE e interestadual; datas de 2026 e 2027; redução/zero somente com classificação certa; Simples conforme opção; frete, desconto e arredondamento por item. Conferir base e valores, não só total. Manter casos de falta de dado e de indisponibilidade como testes de bloqueio.
- **Decisão:** pode-se preparar a publicação dos textos e da calculadora comercial atual com transparência sobre o limite; não divulgar IBS/CBS como funcional até a homologação. A prévia nova não altera a loja Mercos nem o site público.
