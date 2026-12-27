// Combinações: enquanto a página desce, os cartões entram pelo lado, um por cima do outro.
// Depois do último, a rolagem volta ao normal.
import { limitar, seguirRolagem, tela } from './rolagem.js';

const COMBINACOES = [
    { titulo: 'viajar', cor: '#e2a05f', claro: true, ids: [1, 3, 9] },
    { titulo: 'jogar', cor: '#4564dd', ids: [14, 12, 11] },
    { titulo: 'dar de presente', cor: '#141416', ids: [5, 6, 7] },
    { titulo: 'os dias frios', cor: '#35503f', ids: [15, 16, 4] },
];

// Em trechos de rolagem: onde o primeiro cartão espera, a distância entre eles e a pausa no fim
const ENTRADA = 0.5;
const PASSO = 0.92;
const PAUSA = 0.3;

export function iniciarCombinacoes(produtos) {
    const secao = document.getElementById('combinacoes');
    const palco = secao.querySelector('.combinacoes-palco');
    const titulo = palco.querySelector('header');

    palco.insertAdjacentHTML('beforeend', COMBINACOES.map(({ titulo, cor, claro, ids }, i) => `
        <article class="combo ${claro ? 'claro' : ''}" style="--cor: ${cor}; --i: ${i}">
            <h3>Para <span>${titulo}</span></h3>
            ${ids.map(id => produtos.find(p => p.id === id)).map(p => `
            <a href="produto.html?id=${p.id}" aria-label="${p.nome}"><img src="${p.foto}" alt=""></a>`).join('')}
        </article>`).join(''));

    const cartoes = [...palco.querySelectorAll('.combo')];

    // No celular o primeiro cartão espera mais longe, para não cobrir o título
    const entrada = tela.largura > 820 ? ENTRADA : 1;
    // Trecho em que o cartão chega ao lugar dele
    const chegada = i => entrada + i * PASSO;
    const percurso = chegada(COMBINACOES.length - 1) + PAUSA;
    // Um trecho é uma largura de tela; em tela em pé, quase uma altura, para os cartões não voarem
    const trecho = () => Math.max(tela.largura, tela.altura * 0.85);
    const medir = () => { secao.style.height = `${percurso * trecho() + tela.altura}px`; };
    addEventListener('resize', medir);
    medir();

    seguirRolagem({
        alvo: () => limitar(-secao.getBoundingClientRect().top / trecho(), 0, percurso),
        suavidade: 0.16,
        precisao: 0.0004,
        mostrar(andou) {
            cartoes.forEach((cartao, i) => {
                // longe: 0 no lugar, 1 a uma tela de distância. coberto: quanto o próximo já passou por cima
                const longe = Math.max(0, chegada(i) - andou);
                const coberto = i === cartoes.length - 1 ? 0 : limitar((andou - chegada(i)) / PASSO);
                cartao.style.setProperty('--longe', longe.toFixed(4));
                cartao.style.setProperty('--coberto', coberto.toFixed(4));
            });
            // O título some antes de o primeiro cartão terminar de cobrir
            titulo.style.opacity = limitar((chegada(0) - andou) * 6).toFixed(3);
        },
    });

    // Pelo teclado, leva a página até o cartão que recebeu o foco
    palco.addEventListener('focusin', ({ target }) => {
        const i = cartoes.indexOf(target.closest('.combo'));
        if (i < 0 || !target.matches(':focus-visible')) return;
        scrollTo({ top: secao.offsetTop + chegada(i) * trecho() });
    });
}
