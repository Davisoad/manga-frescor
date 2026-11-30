# Plano — Manga & Frescor | Cardápio Digital Premium

## Objetivo e escopo
Construir uma página comercial única para explorar o catálogo oficial, personalizar produtos, manter um carrinho no navegador e enviar um pedido preenchido pelo WhatsApp. Visitantes continuam sem conta/cadastro; esta atualização adiciona somente uma área restrita para a proprietária moderar avaliações, com persistência MySQL para avaliações e sessões administrativas. Não criar blog, gestão geral do catálogo nem fluxo de pagamento. Os dados comerciais e caminhos de imagem continuam editáveis no código, centralizados em `src/data`.

## Implementação
- Next.js App Router, React, TypeScript, Tailwind CSS, Lucide React e Motion apenas se houver benefício concreto.
- Renderização server-first; uma ilha client-side concentra busca/filtros, seleção de complementos, persistência local do carrinho, drawer/modal e geração da mensagem do WhatsApp.
- O TXT anexado em 2026-11-04 passa a ser a fonte oficial do catálogo, substituindo a lista anterior: mostrar somente os 16 produtos nele descritos, em seis categorias e na ordem do arquivo. Para cada categoria, manter os itens na sequência do TXT e a hierarquia título, descrição completa e preço. Valores monetários permanecem em centavos inteiros e são formatados em pt-BR. Complementos não cotados continuam sem opções/preços inventados.
- Persistência com `localStorage`, validação da versão dos dados recuperados e cálculo consistente de subtotal, adicionais e quantidade.
- Carrinho lateral no desktop e modal/drawer móvel acessível por teclado, com resumo claro e link `wa.me` preenchido com composição do pedido; nenhuma confirmação automática.
- As imagens enviadas no ZIP `card.zip` são as fotos dos 16 cards, mapeadas pelos nomes e hospedadas no armazenamento do projeto sem reencodificar os originais; a lista de arquivos e IDs está no item 11 do `TODO.md`. Os materiais originais do PDF continuam preservados em `design/source-assets/` e podem permanecer nas áreas de marca/hero. A foto do combo salada/sobremesa no ZIP é byte a byte igual à foto da salada completa; essa duplicidade fica registrada para a proprietária.
- SEO com metadata, Open Graph, favicon, conteúdo indexável no HTML inicial, manifesto `manus-routes.json`, route manifest sincronizado e SEO local preparado para Alfenas/MG sem endereço inventado.

## Design aprovado
- **Movimento:** editorial botânico contemporâneo para marca alimentar artesanal premium, guiado pelas referências reais do PDF.
- **Princípios:** frescor tangível; hierarquia editorial clara; fotografia como produto, não decoração; detalhes naturais contidos.
- **Cores:** creme `#FFF8EC` e off-white formam uma base quente e legível; verde `#285B32`/`#477B3D` indica frescor e confiança; laranja `#F5A623` adiciona apetite e energia; rosa `#E9B7A9` e bordô `#8E2940` apoiam acentos; texto `#283629` garante contraste.
- **Layout:** cabeçalho enxuto sticky, hero assimétrico com texto editorial e composição fotográfica; categorias em faixa horizontal; catálogo em cards compactos; divisões amplas para facilitar escaneamento, sem seção institucional.
- **Assinaturas visuais:** molduras orgânicas/recortes botânicos discretos; pequenos selos de frescor; detalhes de folha/ramo acompanhando título e seção.
- **Interação:** poucas decisões por etapa, complementos transparentes, estado indisponível claro, feedback imediato ao adicionar, foco preservado em modais/drawer e ações grandes no mobile.
- **Animação:** transições curtas (150–220 ms) em drawer, modal e feedback, sem animação contínua; respeitar `prefers-reduced-motion`.
- **Tipografia:** Playfair Display em títulos editoriais, com peso 700 e itálico para os destaques; Montserrat para interface e textos, garantindo leitura uniforme; Allura como assinatura manuscrita pontual no selo da marca. As fontes são incorporadas localmente pelo Next.js.
- **Essência:** pausas frescas e saborosas no cotidiano, para quem quer refeições e bebidas práticas; personalidade: natural, acolhedora, apetitosa.
- **Voz:** direta, sensorial e calorosa, sem promessas nutricionais não fornecidas. Exemplos: “Seu dia merece mais sabor e frescor.”; “Escolha seus favoritos e montamos o seu pedido.”
- **Wordmark:** lettering “Manga & Frescor” com uma folha e um pequeno acento de manga, desenhado em SVG leve para consistência e acessibilidade.
- **Cor assinatura:** verde botânico `#285B32`, com o laranja manga como acento.

## Estrutura do projeto
- `src/app/`: página pública, área de moderação, API routes, health check, layout, metadata e estilos globais.
- `src/components/layout/`: header, navegação sticky e footer/contato.
- `src/components/sections/`: hero, barra de categorias, catálogo agrupado e seção pública de avaliações.
- `src/components/reviews/`: formulário/lista pública e painel de moderação.
- `src/components/products/`: cards e seletor de opções do produto.
- `src/components/cart/`: drawer/resumo do carrinho e estados vazios.
- `src/data/products.ts`, `categories.ts`, `settings.ts`: fonte centralizada dos produtos, imagens, categorias e configurações comerciais.
- `src/hooks/useCart.ts`: carrinho client-side e persistência local.
- `src/lib/`: moeda, lógica de preço, WhatsApp e submódulo `reviews/` para MySQL, validação, sessões e limitação de tentativas.
- `src/types/`: tipos de produto, adicionais, linha de carrinho e avaliações.
- `src/data/products.ts`: caminhos das fotos dos produtos no armazenamento do projeto (`/manus-storage/...`); `design/source-assets/` mantém as fontes originais do PDF.
- `design/source-assets/`: páginas originais extraídas do PDF, preservadas fora do conteúdo público.
- `public/manus-routes.json`, `public/favicon.svg`, `README.md`, `Dockerfile`: manifesto, identidade do navegador, execução local e runtime standalone de contêiner; não usar exportação estática para APIs/banco.

## Serving e restrições
A aplicação continuará no Preview, agora em Next.js standalone/container na porta `PORT` (3000 por padrão), sem exportação estática nem build estático separado. O app usará o MySQL gerenciado através de `DATABASE_URL`; desenvolvimento e publicação compartilham o mesmo banco, e servidor/banco são capacidades permanentes. A publicação exige `Dockerfile` e declaração `deploy`, mas não será iniciada sem pedido explícito. As fotos geradas usam endereços estáveis `/manus-storage/...`; publicação em Vercel estática exigiria hosting compatível com servidor e cópia desses assets. `NEXT_PUBLIC_SITE_URL` só será informado quando houver origem pública real. Os links de saída continuam sendo os canais oficiais fornecidos.

## Avaliações sem cadastro e moderação
- Inserir, antes do rodapé, seção “Avaliações” com avaliações aprovadas, média e quantidade; reutilizar a identidade existente, sem imagens decorativas novas.
- Formulário público sem conta: nome até 60 caracteres, nota de 1 a 5 estrelas e comentário até 600 caracteres. Validar no servidor, salvar como `pending` e confirmar que aguardará aprovação; não solicitar e-mail ou telefone.
- Leitura pública retorna somente reviews `approved`; avaliações pendentes/rejeitadas, sessões e dados de moderação nunca são públicos. Incluir honeypot e limitador em memória com scopes internos fixos, limite máximo de buckets e limites globais por ação/processo; não confiar em `X-Forwarded-For`/`X-Real-IP` sem contrato verificável nem armazenar IP.
- Área `/avaliacoes/moderar` sem link na navegação pública e com `noindex`; autenticação pela senha de administradora em `ADMIN_PASSWORD`, aprovar/rejeitar, e só avaliações aprovadas aparecem publicamente.
- Sessões usam token opaco aleatório, armazenando apenas hash em tabela dedicada, expiração de 8 horas e cookie `HttpOnly`, `Secure`, `SameSite=None` no Preview HTTPS (tratamento separado para localhost HTTP). Mutação protegida contra CSRF; sem cadastro para clientes.
- Criar APIs sob `src/app/api/reviews/` e `src/app/api/admin/`; persistência/schema idempotente em `src/lib/reviews/` via `mysql2`, queries parametrizadas e `CREATE TABLE IF NOT EXISTS` apenas para reviews e sessões. Não executar migrações destrutivas nem inserir avaliação fictícia no banco compartilhado.
- Declarar no manifesto `/avaliacoes/moderar` (APIs ficam excluídas) e preservar sem mudanças o catálogo, carrinho e pedido por WhatsApp.


## Endurecimento de segurança solicitado
- Ler JSON em streaming com teto por endpoint, medido em bytes UTF-8: 8.192 bytes para envio público, 2.048 para login e 1.024 para moderação; rejeitar Content-Length inválido/superior, tipo de mídia inadequado, UTF-8 inválido e JSON inválido antes de persistir ou moderar.
- MySQL usa a DSN gerenciada intacta, TLS com rejeição de certificado inválido e verificação explícita da identidade do host; pool limitado a 5 conexões, 10 pedidos em fila e timeout de conexão de 10 s. Falhar fechado se o provedor não oferecer certificado verificável; não usar `rejectUnauthorized: false`.
- Para as páginas HTML, `src/proxy.ts` cria nonce criptográfico de 128 bits por requisição e envia CSP no request e response para a integração de nonce do Next.js; scripts/estilos inline dependem do nonce, `unsafe-eval` existe só no desenvolvimento, e `img-src` autoriza apenas `files.manuscdn.com` e o host exato `d36hbw14aib5lz.cloudfront.net` usado pelo storage do projeto (sem wildcard CloudFront). HTML marcado `private, no-store`. `frame-src 'none'` bloqueia iframes iniciados pelo site; `frame-ancestors` e X-Frame-Options não são enviados porque uma política `'none'`/`'self'` bloquearia o Preview em iframe. Isso permanece limitação explícita de clickjacking enquanto não houver origem Preview/produção compatível com allowlist.
- `next.config.ts` fornece `nosniff`, política de referrer e permissões restritas; HSTS de 1 ano apenas em produção, sem `includeSubDomains`/`preload` porque o domínio final ainda não foi definido.
- O painel consulta o TTL restante do registro autenticado; limpa comentários/estado no navegador quando expira e oferece logout. Não renova token: cada sessão termina após 8 h no banco/cookie, evitando sessão persistente renovável.
- O Node 22.23.4 Bookworm slim é fixado ao digest de manifesto OCI verificado do Docker Hub em ambos os estágios; permanece o usuário sem privilégios no runtime.
- O limitador de tentativas continua global por ação/processo porque nenhum IP encaminhado é confiável neste proxy; em ambiente de maior tráfego, acrescentar rate limiting/WAF na borda com identidade de origem autenticada ou challenge opcional, sem confiar diretamente em `X-Forwarded-For`/`X-Real-IP` e sem tornar o formulário dependente de conta.


## Refinamento visual solicitado — avaliações e rodapé
- Reaproveitar o movimento editorial botânico aprovado: creme, verde-floresta, acentos manga, tipografia serifada nos títulos e sans humanista na interface; manter composição clara, espaçada e contida, sem fotos ou decoração novas.
- A seção pública de avaliações recebe hierarquia mais limpa: título curto, resumo de média/quantidade somente quando houver dados publicados, avaliações aprovadas legíveis e formulário em painel distinto. Preservar nota acessível, estados de carregamento/vazio/erro/sucesso, aviso de moderação e ausência de cadastro; não fabricar depoimentos, nota, selo de compra verificada nem volume social.
- O rodapé vira um fechamento visual premium em verde profundo com logo original em fundo de alto contraste, áreas claras de marca, endereço e canais oficiais, além de linha final discreta. Centralizar em `src/data/settings.ts` o endereço exato `Rua Gabriel Moura Leite, 376B, Centro`, o link de busca no Google Maps e a localidade já existente `Alfenas, MG`. Não inventar CEP, horário ou outros dados de atendimento. Manter WhatsApp, Instagram e aviso de que o pedido só é confirmado após atendimento humano.
- Usar semântica `<address>`, links acessíveis e alvo de toque confortável; no celular empilhar blocos sem overflow horizontal nem sobrepor o carrinho flutuante.


## Atualização de fotos do catálogo — `card.zip`
Usar as 16 imagens fornecidas para os 16 IDs existentes, associando-as pelo nome do arquivo; manter o movimento editorial botânico e o tratamento de imagem já implementados. Extrair somente após validação de caminhos e assinaturas, preservar os originais e fazer upload para o armazenamento do projeto, referenciando os caminhos retornados sem alteração. Alterar apenas os campos de imagem dos produtos e textos `alt` quando necessários; manter categoria, nome, descrição, preço, estoque e personalizações sem mudanças. O arquivo `combo_salada_sobremesa.avif` tem conteúdo idêntico a `salada_completa_frango.avif`; conservar o vínculo indicado pelo nome e registrar essa observação para confirmação da proprietária.


## Disponibilidade e ergonomia dos cards
A Salada de Frutas com Creme de Maracujá & Granola passa a estar disponível para compra, sem modificar qualquer outro estado de estoque. Os cards do catálogo mantêm as imagens, títulos e dados oficiais; as descrições exibem um resumo de cerca de três linhas e um controle acessível “Ler descrição completa”/“Mostrar menos”, que expande o texto integral sem alterar a fonte. Tratar o card como coluna flexível, esticar o bloco de conteúdo e ancorar preço e ação no rodapé para alinhar os produtos da mesma linha, com alvos confortáveis no mobile. Não alterar categorias, preços, personalizações, carrinho ou ordem visual dos dados.


## Personalização de pedido e observações
Reutilizar a etapa de pedido em todos os 16 produtos: cada item recebe o campo opcional “Alguma observação?”, limitado a 300 caracteres, com contador. Somente os cinco produtos detalhados abaixo oferecem grupos de opções; os outros 11 mostram apenas a observação. O modal deve indicar seleções obrigatórias/opcionais e seus limites, atualizar o preço unitário, impedir adição sem o mínimo exigido e conservar a aparência premium da marca. Escolhas e notas pertencem à linha do carrinho, persistem no navegador, aparecem no drawer e na mensagem de WhatsApp; linhas só se mesclam quando produto, seleções e observação coincidirem. Valores explicitamente informados são somados em centavos; opções sem preço informado são incluídas, sem inventar complementos, preços ou cobranças.

### Configuração comercial dos grupos
- **Salada Completa com Frango | 38g de Proteína:** “Fonte de carboidratos” obrigatória, escolha exata de 1: Quinoa (+R$ 5,00) ou Macarrão (R$ 0,00 de acréscimo, sem pré-inclusão). “Molhos” opcional, até 1: Molho de iogurte com limão (+R$ 2,50). “Complementos” opcional, até 2: Queijo parmesão (+R$ 3,50) e Bacon (+R$ 3,50).
- **Combo Almoço Leve | Salada Proteica + Suco 500ml:** “Molhos” opcional, até 1: Molho de iogurte com limão (+R$ 2,50). “Sucos 500ml” obrigatório, escolha de 1 incluída: Suco Verde Equilíbrio 500ml, Dourado Equilíbrio 500ml ou Pulso Rubi 500ml. “Complementos” opcional, até 2: Queijo parmesão (+R$ 3,50) e Bacon (+R$ 3,50).
- **Monte a Manga do Momento:** “Como você prefere sua manga?” opcional, até 1: Mais madura e doce ou Mais verde e firme. “Escolha seus temperos” opcional, até 9, sem acréscimo: Sal, Pimenta-do-reino, Páprica defumada doce, Alho em pó, Pimenta chili, Páprica doce, Lemon Pepper, Pimenta caiena e Limão.
- **Combo Salada Proteica + Sobremesa:** “Fonte de carboidratos” obrigatória, escolha exata de 1: Quinoa (+R$ 5,00) ou Macarrão (R$ 0,00 de acréscimo, sem pré-inclusão). “Molhos” opcional, até 1: Molho de iogurte com limão (+R$ 2,50). “Complementos” opcional, até 2: Queijo parmesão (+R$ 3,50) e Bacon (+R$ 3,50).
- **Açaí Essencial 500ml + 4 complementos:** “Complementos” obrigatório, escolher de 1 a 4: Paçoca, Semente de girassol, Chia, Aveia Flocos Finos, Granola, Uva Passas Branca e Semente de Linhaça Dourada são incluídos; Mix de castanhas (+R$ 8,00); Pudim de chia (+R$ 4,00); Creme de whey Ninho (+R$ 7,00); Leite Condensado (+R$ 2,50); Leite em pó (+R$ 3,00).


### Esclarecimento solicitado — fonte de carboidratos
Na Salada Completa com Frango e no Combo Salada Proteica + Sobremesa, a pessoa deve escolher exatamente uma alternativa: Quinoa (+R$ 5,00) ou Macarrão (R$ 0,00 de acréscimo). Macarrão não vem pré-incluído nem pré-selecionado; o pedido exige que a pessoa escolha uma das duas opções.
