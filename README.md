# Manga & Frescor — Cardápio Digital

Cardápio comercial em português, construído com Next.js App Router, React, TypeScript e Tailwind CSS. O catálogo, o carrinho persistido no navegador e o pedido com texto pré-preenchido no WhatsApp continuam no site. A área pública de avaliações não exige cadastro: novos envios ficam pendentes e só aparecem após aprovação no painel privado.

## Executar localmente

Requer Node.js 22.x e pnpm 11.25.0 (fixados no projeto). Para usar avaliações e moderação, o runtime também precisa receber `DATABASE_URL` e `ADMIN_PASSWORD`; configure esses valores no ambiente apropriado, nunca no código, em argumentos de terminal ou em arquivos versionados. Não compartilhe nem registre os valores. `.env.example` lista apenas os nomes esperados.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Abra `http://localhost:3000`. Verifique tipos com `pnpm typecheck` e gere a saída standalone com `pnpm build`. Para executar a versão de produção local, use `pnpm start` depois do build; o script prepara `public/` e `.next/static/` junto à saída standalone.

## Catálogo

- Os 12 produtos, na sequência categoria → título → descrição → preço, com fotos e disponibilidade: `src/data/products.ts`.
- A identidade tipográfica combina Playfair Display em títulos editoriais, Montserrat na interface e Allura como assinatura pontual; as fontes são servidas localmente pelo Next.js.
- Descrições longas aparecem resumidas nos cards e podem ser expandidas pelo controle acessível “Ler descrição completa”.
- Categorias: `src/data/categories.ts`.
- WhatsApp, Instagram, área atendida, taxa de entrega e desconto: `src/data/settings.ts`.
- Valores usam centavos inteiros (`2290` representa `R$ 22,90`).
- Adicionais com preço explícito são cadastrados em centavos e somados ao valor unitário. Somente opções com `included: true` são mostradas como “Incluído”; uma escolha separada com `priceCents: 0` continua selecionável e mostra `R$ 0,00`, sem ser pré-incluída nem alterar o total. Se um preço ainda não tiver sido informado, mantenha `priceCents: null`: ele será marcado como “Valor a confirmar” e não entrará no total.
- Os dois produtos com grupos e limites de seleção são configurados em `src/data/products.ts`; todos os 12 permitem a observação opcional (até 300 caracteres), persistida por linha do carrinho e enviada no WhatsApp.
- `deliveryFeeCents` e `discountCents` começam sem valor definido. Não atribua taxa, desconto ou preço de adicional sem confirmação comercial.
- A Salada de Frutas está atualmente disponível para compra. A disponibilidade de cada item é controlada pelo campo `availability` em `src/data/products.ts`.

## Avaliações e moderação

A seção pública `#avaliacoes` recebe nome (até 60 caracteres), nota de 1 a 5 estrelas e comentário (até 600 caracteres), sem pedir e-mail, telefone ou conta. A avaliação é guardada como pendente e nunca é exibida publicamente até ser aprovada. Depois do envio, a pessoa recebe essa informação na tela.

A proprietária acessa `/avaliacoes/moderar`, entra com a senha definida no segredo seguro `ADMIN_PASSWORD` (mínimo recomendado: 16 caracteres) e pode aprovar ou rejeitar avaliações. A senha não fica no banco nem no repositório. A sessão de administração usa cookie protegido e expira após oito horas; o painel consulta o TTL restante e limpa o estado autenticado quando ele vence. Não há renovação automática. APIs administrativas exigem sessão válida; `robots.txt` desestimula indexação, mas a segurança é feita pela autenticação do servidor.

Os registros ficam no MySQL gerenciado em tabelas `mangaef_reviews` e `mangaef_admin_sessions`; criação do schema é idempotente e não apaga registros existentes. A conta da aplicação precisa criar essas tabelas e consultar/inserir/atualizar/excluir seus registros. Em Vercel Preview, configure uma instância de banco separada da produção; avaliações de teste nunca devem gravar no banco de produção. A listagem pública retorna apenas avaliações aprovadas.

O formulário usa honeypot e limites em memória por processo: 60 envios/hora, 12 tentativas de login/15 minutos e 3.600 leituras/minuto. Como o contrato do proxy não permite validar com segurança os cabeçalhos IP encaminhados, o limitador não confia neles nem armazena IPs. Em deployments serverless, cada instância tem contadores próprios; esses limites não substituem rate limiting na borda.

## Segurança operacional

Os corpos JSON são lidos com limites em streaming antes de serem interpretados: 8 KiB para uma avaliação, 2 KiB para o login e 1 KiB para uma ação de moderação. O serviço valida tipo de conteúdo, tamanho declarado, UTF-8 e JSON e devolve `Retry-After` quando um limite de tentativas é atingido.

A conexão MySQL exige TLS com certificado e identidade do servidor verificados. O pool é limitado a cinco conexões e dez pedidos em espera. Se o certificado do provedor não puder ser verificado, a aplicação deve falhar fechada; não desative a validação TLS.

As páginas usam CSP com nonce aleatório por resposta, cabeçalhos `nosniff`, política de referrer e permissões restritas. `img-src` aceita somente imagens locais, `data:` e `blob:`. HSTS é enviado no runtime de produção e a página é bloqueada contra incorporação por `frame-ancestors 'none'` e `X-Frame-Options: DENY`.

O rate limit da aplicação é por processo e não distingue visitantes. Cabeçalhos IP encaminhados não são usados porque o proxy não oferece aqui um contrato verificável. Não confie diretamente em `X-Forwarded-For` nem exponha IPs de clientes em logs ou no banco.

Na Vercel, antes do tráfego de produção, configure no painel uma regra de Firewall para `Request Path` igual a `/api/admin/session` E `Method` igual a `POST`. Use `Rate Limit`, janela fixa de 10 minutos, limite inicial de 8 requisições e as chaves de origem `IP` e `JA4 Digest`, com ação `Too Many Requests (429)`. A regra é específica para tentativas de login; os limites em memória continuam apenas como defesa complementar. Os contadores do Firewall são por região, não globais entre regiões. É possível observar a regra primeiro com ação `Log`, mas publique-a com ação `429` antes de produção. Escolha também uma região de Functions próxima ao banco de dados para reduzir latência e evite que a soma dos pools (até cinco conexões por instância) exceda o limite do MySQL.

O relatório da revisão, as verificações executadas e os riscos residuais estão em [SECURITY.md](SECURITY.md).

## Build e publicação

Este projeto requer o runtime Next.js server-side. APIs, painel de moderação e persistência usam MySQL gerenciado. O health check é `/health`.

### Deploy na Vercel

1. Importar o repositório na Vercel.
2. Manter o framework Next.js detectado automaticamente.
3. Configurar `DATABASE_URL` e `ADMIN_PASSWORD` em Production. Para Preview, use outro banco e outra senha; nunca reutilize os segredos de produção.
4. Usar em `ADMIN_PASSWORD` uma senha aleatória de alta entropia com pelo menos 16 caracteres.
5. Configurar `NEXT_PUBLIC_SITE_URL` somente em Production com o domínio público definitivo, por exemplo `https://www.mangaefrescor.com.br`, sem barra final.
6. Criar e publicar a regra de rate limiting do Vercel Firewall descrita em Segurança operacional.
7. Executar o deploy após confirmar que o banco aceita conexões públicas/TLS da Vercel.

Os valores devem ser definidos no painel Environment Variables da Vercel, nos ambientes apropriados. Não use `.env.local`, nem coloque o DSN ou a senha no repositório. `NEXT_PUBLIC_SITE_URL` é usado pelo build de produção para canonical, Open Graph e sitemap. Em Preview, `robots.txt` desautoriza indexação.

Como o banco pode estar fora da rede da Vercel, confirme com o provedor MySQL:

- o TLS ativo;
- um certificado verificado por uma CA pública;
- a identidade do servidor compatível;
- o IP ou rede da Vercel autorizado, se o banco tiver allowlist;
- backups e limites de conexões adequados ao pool de cinco conexões por instância.

O `Dockerfile` permanece como opção para hospedagem em contêiner, mas não é usado pelo deploy normal da Vercel.

## Canais e rotas

A rota pública principal é `/`. O catálogo contém somente 12 produtos organizados em cinco categorias na ordem indicada no TXT comercial mais recente. O estado do carrinho persiste em `localStorage`; a finalização monta uma mensagem com linhas, quantidades, escolhas, subtotais e total e abre o WhatsApp oficial. Nenhum pagamento ou aceite automático é simulado.
