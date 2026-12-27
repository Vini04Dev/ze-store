// Combinações: enquanto a página desce, o trilho anda para o lado; depois a rolagem volta ao normal.
import { reais } from './produtos.js';
import { adicionar } from './carrinho.js';

const COMBINACOES = [
    { titulo: 'viajar', cor: '#e2a05f', claro: true, ids: [1, 3, 9] },
    { titulo: 'jogar', cor: '#4564dd', ids: [14, 12, 11] },
    { titulo: 'presentear', cor: '#141416', ids: [5, 6, 7] },
    { titulo: 'dias frios', cor: '#35503f', ids: [15, 16, 4] },
];

export function iniciarCombinacoes(produtos) {
    const secao = document.getElementById('combinacoes');
    const trilho = secao.querySelector('.combinacoes-trilho');

    trilho.insertAdjacentHTML('beforeend', COMBINACOES.map(({ titulo, cor, claro, ids }) => {
        const lista = ids.map(id => produtos.find(p => p.id === id));
        const total = lista.reduce((soma, p) => soma + p.preco, 0);
        return `
            <article class="combo ${claro ? 'claro' : ''}" style="--cor: ${cor}">
                <div class="combo-texto">
                    <h3>Para <span>${titulo}</span></h3>
                    <ul>${lista.map(p => `<li><a href="produto.html?id=${p.id}">${p.nome}</a></li>`).join('')}</ul>
                    <button class="botao" data-ids="${ids}">Levar tudo por ${reais(total)}</button>
                </div>
                ${lista.map(p => `<img src="${p.foto}" alt="">`).join('')}
            </article>`;
    }).join(''));

    const cartoes = [...trilho.querySelectorAll('.combo')];
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let percurso = 0;
    let atual = null;
    let rodando = false;

    // Um pixel de rolagem vale um pixel para o lado
    function medir() {
        percurso = trilho.offsetWidth - innerWidth;
        secao.style.height = `${percurso + innerHeight}px`;
        acordar();
    }

    function quadro() {
        const alvo = Math.min(percurso, Math.max(0, -secao.getBoundingClientRect().top));
        const falta = alvo - (atual ?? alvo);
        rodando = !parado && Math.abs(falta) > 0.5;
        atual = rodando ? atual + falta * 0.16 : alvo;
        trilho.style.transform = `translateX(${-atual}px)`;
        for (const cartao of cartoes) {
            const longe = (cartao.offsetLeft + cartao.offsetWidth / 2 - atual) / innerWidth - 0.5;
            cartao.style.setProperty('--longe', Math.min(1.2, Math.max(-1.2, longe)).toFixed(4));
        }
        if (rodando) requestAnimationFrame(quadro);
    }

    function acordar() {
        if (rodando) return;
        rodando = true;
        requestAnimationFrame(quadro);
    }

    trilho.addEventListener('click', ({ target }) => {
        const { ids } = target.closest('button')?.dataset ?? {};
        if (ids) adicionar(ids.split(','));
    });

    // Pelo teclado, leva a página até o cartão que recebeu o foco
    trilho.addEventListener('focusin', ({ target }) => {
        const cartao = target.closest('.combo');
        if (!cartao || !target.matches(':focus-visible')) return;
        const lado = cartao.offsetLeft - (innerWidth - cartao.offsetWidth) / 2;
        scrollTo({ top: secao.getBoundingClientRect().top + scrollY + Math.min(percurso, Math.max(0, lado)) });
    });

    addEventListener('scroll', acordar, { passive: true });
    addEventListener('resize', medir);
    medir();
}
