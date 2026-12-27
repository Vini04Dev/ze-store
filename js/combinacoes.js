// Combinações: enquanto a página desce, os cartões entram pelo lado, um por cima do outro.
// Depois do último, a rolagem volta ao normal.
const COMBINACOES = [
    { titulo: 'viajar', cor: '#e2a05f', claro: true, ids: [1, 3, 9] },
    { titulo: 'jogar', cor: '#4564dd', ids: [14, 12, 11] },
    { titulo: 'dar de presente', cor: '#141416', ids: [5, 6, 7] },
    { titulo: 'os dias frios', cor: '#35503f', ids: [15, 16, 4] },
];

// Em larguras de tela: onde o primeiro cartão espera, a distância entre eles e a pausa no fim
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
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let atual = null;
    let rodando = false;

    // Quanto rolar até o cartão chegar ao lugar dele, em larguras de tela
    const chegada = i => ENTRADA + i * PASSO;
    const percurso = (chegada(COMBINACOES.length - 1) + PAUSA) * 100;
    secao.style.height = `calc(${percurso}vw + 100vh)`;

    function quadro() {
        const alvo = Math.min(percurso / 100, Math.max(0, -secao.getBoundingClientRect().top / innerWidth));
        const falta = alvo - (atual ?? alvo);
        rodando = !parado && Math.abs(falta) > 0.0004;
        atual = rodando ? atual + falta * 0.16 : alvo;
        cartoes.forEach((cartao, i) => {
            // longe: 0 no lugar, 1 a uma tela de distância. coberto: quanto o próximo já passou por cima
            const longe = Math.max(0, chegada(i) - atual);
            const coberto = i === cartoes.length - 1 ? 0 : Math.min(1, Math.max(0, (atual - chegada(i)) / PASSO));
            cartao.style.setProperty('--longe', longe.toFixed(4));
            cartao.style.setProperty('--coberto', coberto.toFixed(4));
        });
        // O título some antes de o primeiro cartão terminar de cobrir
        titulo.style.opacity = Math.min(1, Math.max(0, (chegada(0) - atual) * 6)).toFixed(3);
        if (rodando) requestAnimationFrame(quadro);
    }

    function acordar() {
        if (rodando) return;
        rodando = true;
        requestAnimationFrame(quadro);
    }

    // Pelo teclado, leva a página até o cartão que recebeu o foco
    palco.addEventListener('focusin', ({ target }) => {
        const i = cartoes.indexOf(target.closest('.combo'));
        if (i >= 0 && target.matches(':focus-visible')) scrollTo({ top: secao.getBoundingClientRect().top + scrollY + chegada(i) * innerWidth });
    });

    addEventListener('scroll', acordar, { passive: true });
    addEventListener('resize', acordar);
    acordar();
}
