# Manga & Frescor — abrir no VS Code

Este pacote contém o código-fonte do cardápio, os arquivos de configuração e as imagens dos 16 produtos. As fotos foram incluídas em `public/products/catalog/` para que o site também as carregue ao rodar no computador. O catálogo nesta cópia usa caminhos locais; o projeto original da plataforma não foi alterado.

## Requisitos

- Node.js 20.9 ou superior.
- pnpm 11.25.0 (versão fixada no `package.json`).
- Visual Studio Code.

## Abrir e executar

1. Extraia `Manga-e-Frescor.zip` para uma pasta no seu computador.
2. No VS Code, escolha **Arquivo → Abrir Pasta...** e selecione a pasta `Manga-e-Frescor` extraída.
3. Abra um terminal dentro do VS Code. Instale/ative a versão do pnpm usada pelo projeto caso ainda não esteja disponível: `npm install --global pnpm@11.25.0`.
4. Instale as dependências: `pnpm install --frozen-lockfile`.
5. Inicie o site: `pnpm dev`.
6. Abra `http://localhost:3000` no navegador.

A primeira instalação precisa de internet para baixar as dependências. A pasta `node_modules` não vem dentro do ZIP porque é grande e deve ser recriada para o sistema operacional do seu computador.

## Fazer alterações

- Produtos, descrições, preços, opções e caminhos das fotos: `src/data/products.ts`.
- Categorias: `src/data/categories.ts`.
- WhatsApp, Instagram e configurações comerciais: `src/data/settings.ts`.
- Estilos: `src/app/globals.css`.
- Componentes da página, cards, personalização e carrinho: `src/components/`.
- Fotos do catálogo: `public/products/catalog/`.

As personalizações e o carrinho ficam no navegador. Para conferir as verificações de código/build, execute `pnpm typecheck` e `pnpm build`.

## Avaliações e banco de dados

O cardápio, o carrinho e o fluxo para montar um pedido no WhatsApp podem ser usados sem configurar banco de dados. As funções de avaliação, moderação e login administrativo precisam de um servidor MySQL seu e de uma senha de administração. O aplicativo exige conexão MySQL com TLS e verificação do certificado/identidade do servidor; não desative essa validação.

Para configurar essas funções, copie `.env.example` para `.env.local` e preencha `DATABASE_URL` com a conexão do seu MySQL e `ADMIN_PASSWORD` com uma senha forte. Mantenha `.env.local` privado: ele é ignorado pelo Git e não deve ser enviado ou compartilhado. Sem banco configurado, não use as rotas de avaliações/moderação localmente.

## Observações

- O carrinho prepara o texto para o WhatsApp oficial configurado; ele não envia pedidos automaticamente.
- O ZIP contém os arquivos do projeto e as fotos atuais, mas não contém Node.js, pnpm ou `node_modules`.
- O conteúdo não inclui o histórico Git nem chaves/senhas da plataforma.
