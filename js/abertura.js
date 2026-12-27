// Abertura: a logo encolhe e entra na barra enquanto os produtos se afastam.
// Tudo sai da posição da página, então rolar de volta faz o caminho inverso.

// id do produto, posição (% da tela), altura (vh), giro, profundidade e desfoque
const FLUTUANTES = [
    { id: 5, x: 31, y: 20, h: 17, r: -14, z: 14, b: 2.5 },
    { id: 6, x: 68, y: 17, h: 11, r: 12, z: 12, b: 2.5 },
    { id: 1, x: 13, y: 27, h: 30, r: -12, z: 26, b: 0 },
    { id: 14, x: 86, y: 30, h: 27, r: 7, z: 24, b: 0 },
    { id: 11, x: 23, y: 80, h: 15, r: 10, z: 20, b: 1 },
    { id: 2, x: 74, y: 78, h: 25, r: -10, z: 18, b: 1.5 },
    { id: 3, x: 10, y: 70, h: 46, r: -7, z: 38, b: 0 },
    { id: 16, x: 90, y: 72, h: 48, r: 8, z: 40, b: 0 },
];

export function iniciarAbertura(produtos) {
    const secao = document.getElementById('inicio');
    const palco = secao.querySelector('.palco');
    const marca = document.querySelector('.marca');
    palco.insertAdjacentHTML('afterbegin', FLUTUANTES.map(({ id, x, y, h, r, z, b }) => `
        <img class="flutuante" src="${produtos.find(p => p.id === id).foto}" alt=""
            style="--x: ${x}%; --y: ${y}%; --h: ${h}vh; --r: ${r}deg; --fundo-z: ${z}; --b: ${b}px; --lado: ${x < 50 ? -1 : 1}">`).join(''));

    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const alvo = { p: 0, mx: 0, my: 0 };
    const atual = { p: null, mx: 0, my: 0 };
    let rodando = false;

    function medir() {
        const largura = Math.min(innerHeight * 0.6, innerWidth * 0.44);
        marca.style.setProperty('--razao', largura / marca.offsetWidth);
        // O centro da logo fica a 44,5% da altura, em qualquer proporção de tela
        const naBarra = marca.offsetTop + parseFloat(getComputedStyle(marca).getPropertyValue('--topo'));
        marca.style.setProperty('--descida', `${innerHeight * 0.445 - largura * marca.offsetHeight / marca.offsetWidth / 2 - naBarra}px`);
        acordar();
    }

    function quadro() {
        alvo.p = Math.min(1, scrollY / (innerHeight * 0.85));
        rodando = false;
        for (const nome of ['p', 'mx', 'my']) {
            const falta = alvo[nome] - (atual[nome] ?? alvo[nome]);
            const chegou = parado || atual[nome] === null || Math.abs(falta) < 0.001;
            atual[nome] = chegou ? alvo[nome] : atual[nome] + falta * 0.14;
            if (!chegou) rodando = true;
            palco.style.setProperty(`--${nome}`, atual[nome].toFixed(4));
        }
        // A logo chega na barra um pouco antes de os produtos sumirem
        const entrou = Math.min(1, atual.p / 0.8);
        marca.style.setProperty('--entrou', (entrou * entrou * (3 - 2 * entrou)).toFixed(4));
        if (rodando) requestAnimationFrame(quadro);
    }

    function acordar() {
        if (rodando) return;
        rodando = true;
        requestAnimationFrame(quadro);
    }

    addEventListener('scroll', acordar, { passive: true });
    addEventListener('resize', medir);
    if (!parado) palco.addEventListener('pointermove', ({ clientX, clientY }) => {
        alvo.mx = 0.5 - clientX / innerWidth;
        alvo.my = 0.5 - clientY / innerHeight;
        acordar();
    });
    medir();
}
