# Zé Store

Online store for a variety shop from São Sebastião do Paraíso, Brazil. It has a product catalog with filters, product pages and a shopping cart, all in plain JavaScript, with no framework and no build step.

<img src="docs/preview.webp" width="800" alt="Store home page, with the shop's logo in the center and a short line below it">

This is a demo: products, prices and reviews are samples, and nothing is for sale. The site is in Brazilian Portuguese.

## Features

- **Catalog** with 20 products, filtered by category and sorted by price or rating
- **Product page** with installments, quantity and related products
- **Shopping cart** that keeps its items in the browser and stays in sync between open tabs
- **Entrance** where product cards rise into a stack and the last one, which carries the logo and is the page itself, bends and expands to fill the screen. A click, key or scroll skips it, and it doesn't play with reduced motion on
- **Opening driven by scroll**: the logo shrinks into the floating bar, and scrolling back reverses it
- **Showcase** that goes through clothing, electronics and jewelry as the page scrolls, with a link to each filtered category
- **Horizontal section** with four ready-made sets: the page keeps scrolling down while the cards slide in from the side and stack on top of each other
- **Liquid glass** on the bar and buttons: a displacement map bends what passes behind the edges. It works in Chromium browsers; the others show a plain blur

## Running

The pages load their data with `fetch`, so they need a local server:

```bash
git clone https://github.com/Vini04Dev/ze-store.git
cd ze-store
python -m http.server 5080
```

Then open http://localhost:5080.

## Code

| Path | Contents |
|---|---|
| `index.html`, `produto.html` | Home page and product page |
| `dados/produtos.json` | Product list |
| `js/produtos.js` | Loads the products and builds the cards |
| `js/carrinho.js` | Shopping cart |
| `js/entrada.js` | Entrance with the card stack |
| `js/abertura.js`, `js/vitrine.js`, `js/combinacoes.js` | Scroll-driven opening, showcase and horizontal section |
| `js/rolagem.js` | Smooth scroll tracking shared by those sections |
| `js/catalogo.js`, `js/avaliacoes.js` | Filters and reviews |
| `js/faixa.js`, `js/sobre.js` | Moving strip, About section and closing call |
| `js/vidro.js` | Glass effect |
| `js/loja.js`, `js/produto.js` | Entry point of each page |
| `css/` | One file per part of the site, plus `base.css` |
| `aws/` | API from the first version, no longer in use |

## Background

It started in June 2026 as an assignment for the Cloud Fundamentals course at the Federal University of Lavras (UFLA), taught by Professor Rodrigo Aparecido. That version ran on AWS: the site on S3 and CloudFront, and an API on API Gateway and Lambda, which converted prices from US dollars to Brazilian reais and cached products in DynamoDB for 24 hours. The function and the [architecture diagram](aws/arquitetura.mmd) are in `aws/`.

In December the store left AWS and became a static site, with a new design, products in Portuguese and a working cart.

## Credits

- Sample products and photos from [Fake Store API](https://fakestoreapi.com)
- Font: Poppins, from Google Fonts

Made by [Vinícius Santos](https://github.com/Vini04Dev).
