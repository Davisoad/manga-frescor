# Fontes de imagens e referências

## Material fornecido pelo cliente

Fonte: `Documentosemtítulo.pdf`, enviado pelo usuário nesta conversa. Os três objetos visuais incorporados no PDF foram extraídos para `design/source-assets/` (fora de `public/`, para que artes com textos de referência não sejam publicadas acidentalmente):

- `pdf-image-000.jpg`: mockup horizontal do cardápio; usado como referência de layout e origem dos recortes fotográficos.
- `pdf-image-001.png`: peça visual Manga & Frescor; mantida como referência de marca.
- `pdf-image-002.png`: infográfico de Suco Verde; mantido como referência visual, sem publicar nem repetir as alegações do material que não constam no catálogo.

O wordmark vetorial `public/brand/logo.svg` foi redesenhado a partir da assinatura presente no PDF. `public/brand/og-image.png` usa a assinatura do material de marca em um recorte social de 1200×630, sem reproduzir o cartaz completo. `public/favicon.svg` é um símbolo botânico simples na paleta fornecida.

Recortes fotográficos derivados do mockup original, armazenados como assets locais do site:

- `public/products/saladas/salada-pdf-reference.jpg`
- `public/products/sucos/suco-verde-pdf-clean.jpg`
- `public/products/acai/acai-pdf-clean.jpg`

As imagens geradas para os demais produtos são arquivos locais em `public/products/catalog/`, referenciados pelo objeto `image` no início de `src/data/products.ts`. Elas fazem parte do deploy da Vercel e não dependem de armazenamento externo da plataforma.

Os recortes finais do Suco Verde e do açaí usam as fotografias dos cards de categoria do mockup, sem os fragmentos de navegação/wordmark dos recortes preliminares.

## Coca-Cola Zero 200 ml

A fotografia `public/products/bebidas/coca-cola-zero-200ml.jpg` foi selecionada para representar o produto real, sem recriar a marca ou embalagem. Página de produto usada como fonte/referência: [Carrefour — Refrigerante Coca-Cola sem açúcar PET 200 ml](https://mercado.carrefour.com.br/produto/refrigerante-coca-cola-sem-acucar-pet-200-ml-13553). A disponibilidade, os direitos de uso e a correspondência da embalagem devem ser revalidados antes de uma publicação comercial externa.
