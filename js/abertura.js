// Abertura: a logo encolhe e entra na barra com a rolagem.
// Tudo sai da posição da página, então rolar de volta faz o caminho inverso.
export function iniciarAbertura() {
    const palco = document.querySelector('.palco');
    const marca = document.querySelector('.marca');
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let atual = null;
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
        const alvo = Math.min(1, scrollY / (innerHeight * 0.85));
        const falta = alvo - (atual ?? alvo);
        rodando = !parado && Math.abs(falta) > 0.001;
        atual = rodando ? atual + falta * 0.14 : alvo;
        palco.style.setProperty('--p', atual.toFixed(4));
        const entrou = Math.min(1, atual / 0.8);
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
    medir();
}
