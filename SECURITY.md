# Relatório de segurança — Manga & Frescor

**Data:** revisão inicial em 3 de novembro de 2026; adendo em 4 de novembro de 2026. **Escopo:** revisão das rotas públicas e administrativas de avaliações, sessão, pool MySQL, configuração Next.js, imagem Docker e CSP de imagens. Foram usados inspeção estática, typecheck, build e smoke checks sem consultar avaliações existentes. Isto não é um teste de intrusão nem uma certificação de segurança.

## O que foi encontrado

Nas rotas e componentes revisados, não encontrei malware, backdoor, código ofuscado ou payload malicioso. Encontrei, porém, uma falha real de disponibilidade: os endpoints liam o corpo inteiro com `request.text()` e só depois conferiam o tamanho. Um envio muito grande podia consumir memória antes da rejeição. A verificação foi substituída por leitura em streaming com teto em bytes, incluindo quando o cliente não informa `Content-Length`.

Essa falha não demonstra que alguém a tenha explorado. Não consultei linhas de avaliações, comentários, sessões administrativas ou logs para procurar atividade passada.

Os assets do catálogo agora são locais e fazem parte do deploy. A CSP permite somente imagens da própria origem, `data:` e `blob:`, evitando dependência de CDN externo e reduzindo a superfície de exfiltração de dados por imagens.

## Controles aplicados

Os corpos são limitados a 8.192 bytes no envio público, 2.048 no login administrativo e 1.024 na moderação. O serviço valida `Content-Type`, `Content-Length`, UTF-8 e JSON antes de prosseguir; tamanho excedido recebe `413` e tipo incompatível recebe `415`. Respostas de rate limit incluem `Retry-After`.

A conexão MySQL preserva a DSN em variável de ambiente, exige TLS com rejeição de certificado inválido e verificação de identidade do servidor, e limita o pool a cinco conexões, dez solicitações em fila e dez segundos para conectar. Não há fallback que desative a validação TLS. O driver documenta `rejectUnauthorized` e `verifyIdentity` como opções explícitas de SSL. [2]

As páginas HTML recebem CSP com nonce criptográfico novo por requisição, `strict-dynamic`, sem `unsafe-inline` e sem `unsafe-eval` em produção. O HTML com nonce usa `private, no-store`. `img-src` permite somente a própria origem, `data:` e `blob:`. Essa forma de nonce por requisição segue a documentação do App Router do Next.js. [1] Também são enviados `X-Content-Type-Options: nosniff`, `Referrer-Policy`, permissões restritas, HSTS de um ano em produção, `X-Frame-Options: DENY` e `frame-ancestors 'none'`.

A imagem `node:22.23.4-bookworm-slim` foi fixada pelo digest OCI oficial `sha256:4b150b48b4116e2a22f2c39cc27025fbf4f153e2078fd3b14d159fdb5c7279da` nos estágios de build e runtime; o processo final continua sem privilégios de root. O digest foi conferido nos metadados oficiais do Docker Hub. [3]

A sessão continua limitada a oito horas e tem logout manual. O painel agora consulta o tempo restante da sessão e limpa a lista de avaliações e o estado autenticado ao expirar; não renova o token automaticamente.

## Validações executadas

`pnpm typecheck`, `pnpm build` e `pnpm audit` terminaram sem erros; o audit retornou “No known vulnerabilities found” no momento da verificação. A página respondeu `200`; o nonce mudou entre requisições e as 11 tags `<script>` renderizadas tinham nonce. A resposta incluiu os cabeçalhos esperados e não incluiu bloqueio de framing.

Os assets locais são servidos pelo próprio Next.js e a otimização de imagens fica habilitada para produção pela configuração padrão do framework.

Um POST chunked de 8.193 bytes foi rejeitado com `413` antes da validação/persistência da avaliação. O manifesto `/manus-routes.json` e `/health/` responderam `200`. Uma consulta sem cookie a `/api/admin/session` retornou `authenticated:false`; ela confirmou a conexão TLS e a inicialização idempotente do schema, sem listar avaliações. Não usei a senha administrativa, não criei avaliação fictícia e não acessei o endpoint que lista registros.

## Controles externos pendentes

O rate limiter da aplicação é em memória por processo e não distingue visitantes; instâncias serverless mantêm contadores separados. Não confio em `X-Forwarded-For` ou `X-Real-IP` porque o contrato do proxy atual não permite verificar a origem desses valores. Nenhum armazenamento novo foi adicionado. Antes do tráfego de produção na Vercel, configure e publique uma regra de Firewall para `Request Path` igual a `/api/admin/session` E `Method` igual a `POST`, com limite inicial de 8 requisições por 10 minutos, chaves `IP` e `JA4 Digest` e resposta `429`. Os contadores do Firewall são por região, portanto não são globais entre regiões; essa regra é uma proteção de borda complementar ao limite local. A configuração na conta Vercel ainda precisa ser aplicada e validada.

A CSP ainda não restringe quem pode incorporar o site. Depois de definir o domínio de produção e as origens confiáveis do Preview, estabeleça uma diretiva `frame-ancestors` compatível com o ambiente publicado. A validação completa do ciclo de avaliação — envio por uma pessoa real, aprovação pela proprietária e aparição pública — permanece pendente; nenhum dado de teste foi gravado no banco compartilhado.

## Referências

[1]: https://nextjs.org/docs/app/guides/content-security-policy "Content Security Policy para Next.js"
[2]: https://github.com/sidorares/node-mysql2/blob/v3.24.6/typings/mysql/lib/Connection.d.ts "Opções SSL do mysql2 3.24.6"
[3]: https://hub.docker.com/v2/repositories/library/node/tags/22.23.4-bookworm-slim "Metadados oficiais da tag Node no Docker Hub"
