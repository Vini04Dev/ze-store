// Página inicial: carrega os produtos e inicia cada seção.
import { carregarProdutos } from './produtos.js';
import { mostrarEntrada } from './entrada.js';
import { iniciarAbertura } from './abertura.js';
import { iniciarVitrine } from './vitrine.js';
import { iniciarCatalogo } from './catalogo.js';
import { iniciarCombinacoes } from './combinacoes.js';
import { iniciarAvaliacoes } from './avaliacoes.js';
import { iniciarFaixa } from './faixa.js';
import { iniciarSobre } from './sobre.js';
import './carrinho.js';
import './vidro.js';

// Marca na barra a seção que está na tela
const links = [...document.querySelectorAll('.barra a')];
const observador = new IntersectionObserver(secoes => secoes.forEach(({ target, isIntersecting }) => {
    links.find(a => a.hash === `#${target.id}`)?.classList.toggle('ativo', isIntersecting);
}), { rootMargin: '-45% 0px -50%' });
document.querySelectorAll('section[id], footer[id]').forEach(secao => observador.observe(secao));

iniciarFaixa();
iniciarSobre();

try {
    const produtos = await carregarProdutos();
    iniciarAbertura();
    iniciarVitrine(produtos);
    iniciarCatalogo(produtos);
    iniciarCombinacoes(produtos);
    iniciarAvaliacoes(produtos);
    await mostrarEntrada(produtos);
} catch (erro) {
    console.error(erro);
    document.getElementById('produtos').innerHTML = '<p class="vazio">Não foi possível carregar os produtos. Recarregue a página para tentar de novo.</p>';
} finally {
    document.documentElement.classList.remove('entrando');
    history.scrollRestoration = 'auto';
}
