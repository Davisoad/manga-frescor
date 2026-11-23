# Manga & Frescor — Cardápio Digital

Cardápio comercial em português, construído com Next.js App Router, React, TypeScript e Tailwind CSS. O catálogo, o carrinho persistido no navegador e o pedido com texto pré-preenchido no WhatsApp continuam no site. A área pública de avaliações não exige cadastro: novos envios ficam pendentes e só aparecem após aprovação no painel privado.

## Executar localmente

Requer Node.js 20.9 ou superior e pnpm 11.25.0 (fixado no projeto). Para usar avaliações e moderação, o runtime também precisa receber `DATABASE_URL` e `ADMIN_PASSWORD`; configure esses valores no ambiente de execução, nunca no código, em argumentos de terminal ou em arquivos versionados. Não compartilhe nem registre os valores. O painel Manus injeta as variáveis no Preview e no contêiner publicado.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Abra `http://localhost:3000`. Verifique tipos com `pnpm typecheck` e gere a saída standalone com `pnpm build`. Para executar a versão de produção local, use `pnpm start` depois do build; o script prepara `public/` e `.next/static/` junto à saída standalone.

## Catálogo

- Os 16 produtos, na sequência categoria → título → descrição → preço, com fotos e disponibilidade: `src/data/products.ts`.
- Descrições longas aparecem resumidas nos cards e podem ser expandidas pelo controle acessível “Ler descrição completa”.
- Categorias: `src/data/categories.ts`.
- WhatsApp, Instagram, área atendida, taxa de entrega e desconto: `src/data/settings.ts`.
- Valores usam centavos inteiros (`2290` representa `R$ 22,90`).
- Adicionais com preço explícito são cadastrados em centavos e somados ao valor unitário. Somente opções com `included: true` são mostradas como “Incluído”; uma escolha separada com `priceCents: 0` continua selecionável e mostra `R$ 0,00`, sem ser pré-incluída nem alterar o total. Se um preço ainda não tiver sido informado, mantenha `priceCents: null`: ele será marcado como “Valor a confirmar” e não entrará no total.
- Os cinco produtos com grupos e limites de seleção são configurados em `src/data/products.ts`; todos os 16 permitem a observação opcional (até 300 caracteres), persistida por linha do carrinho e enviada no WhatsApp.
- `deliveryFeeCents` e `discountCents` começam sem valor definido. Não atribua taxa, desconto ou preço de adicional sem confirmação comercial.
- A Salada de Frutas está atualmente disponível para compra. A disponibilidade de cada item é controlada pelo campo `availability` em `src/data/products.ts`.

## Avaliações e moderação

A seção pública `#avaliacoes` recebe nome (até 60 caracteres), nota de 1 a 5 estrelas e comentário (até 600 caracteres), sem pedir e-mail, telefone ou conta. A avaliação é guardada como pendente e nunca é exibida publicamente até ser aprovada. Depois do envio, a pessoa recebe essa informação na tela.

A proprietária acessa `/avaliacoes/moderar`, entra com a senha definida no segredo seguro `ADMIN_PASSWORD` (mínimo recomendado: 16 caracteres) e pode aprovar ou rejeitar avaliações. A senha não fica no banco nem no repositório. A sessão de administração usa cookie protegido e expira após oito horas; o painel consulta o TTL restante e limpa o estado autenticado quando ele vence. Não há renovação automática. APIs administrativas exigem sessão válida; `robots.txt` desestimula indexação, mas a segurança é feita pela autenticação do servidor.

Os registros ficam no MySQL gerenciado em tabelas `mangaef_reviews` e `mangaef_admin_sessions`; criação do schema é idempotente e não apaga registros existentes. O banco do Preview é compartilhado com a versão publicada: avaliações reais enviadas pelo formulário são gravações reais, então não use envios fictícios para testar. A listagem pública retorna apenas avaliações aprovadas.

O formulário usa honeypot e limites globais por processo: 60 envios/hora, 12 tentativas de login/15 minutos e 3.600 leituras/minuto. Como o contrato do proxy não permite validar com segurança os cabeçalhos IP encaminhados, o limitador não confia neles nem armazena IPs; o limite é compartilhado pelas pessoas que atingirem a mesma instância.

## Segurança operacional

Os corpos JSON são lidos com limites em streaming antes de serem interpretados: 8 KiB para uma avaliação, 2 KiB para o login e 1 KiB para uma ação de moderação. O serviço valida tipo de conteúdo, tamanho declarado, UTF-8 e JSON e devolve `Retry-After` quando um limite de tentativas é atingido.

A conexão MySQL exige TLS com certificado e identidade do servidor verificados. O pool é limitado a cinco conexões e dez pedidos em espera. Se o certificado do provedor não puder ser verificado, a aplicação deve falhar fechada; não desative a validação TLS.

As páginas usam CSP com nonce aleatório por resposta, cabeçalhos `nosniff`, política de referrer e permissões restritas. `img-src` aceita somente imagens locais, `data:` e `blob:`. HSTS é enviado no runtime de produção e a página é bloqueada contra incorporação por `frame-ancestors 'none'` e `X-Frame-Options: DENY`.

O rate limit atual é compartilhado por processo e não distingue visitantes. Cabeçalhos IP encaminhados não são usados porque o proxy não oferece aqui um contrato verificável. Para tráfego alto, configure proteção por origem na borda/WAF ou um desafio anti-automação opcional; não confie diretamente em `X-Forwarded-For` e não exponha IPs de clientes em logs ou no banco.

O relatório da revisão, as verificações executadas e os riscos residuais estão em [SECURITY.md](SECURITY.md).

## Build e publicação

Este projeto requer o runtime Next.js server-side. APIs, painel de moderação e persistência usam MySQL gerenciado. O health check é `/health`.

### Deploy na Vercel

1. Importar o repositório na Vercel.
2. Manter o framework Next.js detectado automaticamente.
3. Configurar `DATABASE_URL` no ambiente Production e, se desejar usar Preview, no ambiente correspondente.
4. Configurar uma `ADMIN_PASSWORD` forte, com pelo menos 16 caracteres.
5. Configurar `NEXT_PUBLIC_SITE_URL` com o domínio público definitivo, por exemplo `https://www.mangaefrescor.com.br`, sem barra final.
6. Executar o deploy após confirmar que o banco aceita conexões públicas/TLS da Vercel.

Os valores devem ser definidos no painel Environment Variables da Vercel. Não use `.env.local`, nem coloque o DSN ou a senha no repositório. `NEXT_PUBLIC_SITE_URL` é usado pelo build para canonical, Open Graph e sitemap.

Como o banco pode estar fora da rede da Vercel, confirme com o provedor MySQL:

- o TLS ativo;
- um certificado verificado por uma CA pública;
- a identidade do servidor compatível;
- o IP ou rede da Vercel autorizado, se o banco tiver allowlist;
- backups e limites de conexões adequados ao pool de cinco conexões por instância.

O `Dockerfile` permanece como opção para hospedagem em contêiner, mas não é usado pelo deploy normal da Vercel.

## Canais e rotas

A rota pública principal é `/`. O catálogo contém somente 16 produtos organizados em seis categorias na ordem indicada no TXT comercial mais recente. O estado do carrinho persiste em `localStorage`; a finalização monta uma mensagem com linhas, quantidades, escolhas, subtotais e total e abre o WhatsApp oficial. Nenhum pagamento ou aceite automático é simulado.
