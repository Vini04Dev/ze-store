// Vidro líquido: um mapa de deslocamento curva o que passa atrás da borda arredondada.
// Só o Chromium aceita esse filtro; nos outros navegadores fica o desfoque do CSS.
const SVG = 'http://www.w3.org/2000/svg';
const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

if (navigator.userAgentData?.brands.some(b => b.brand === 'Chromium')) {
    const filtros = document.createElementNS(SVG, 'svg');
    filtros.setAttribute('aria-hidden', 'true');
    filtros.style.cssText = 'position: absolute; width: 0; height: 0';
    document.body.append(filtros);

    const curvar = (elemento, id) => {
        const largura = Math.round(elemento.offsetWidth);
        const altura = Math.round(elemento.offsetHeight);
        if (!largura || !altura) return;
        const tela = Object.assign(document.createElement('canvas'), { width: largura, height: altura });
        const contexto = tela.getContext('2d');
        const mapa = contexto.createImageData(largura, altura);
        const raio = altura / 2;
        const borda = altura * 0.42;
        for (let y = 0; y < altura; y++) {
            for (let x = 0; x < largura; x++) {
                const dx = x + 0.5 - limitar(x + 0.5, raio, largura - raio);
                const dy = y + 0.5 - raio;
                const distancia = Math.hypot(dx, dy) || 1;
                const fundura = raio - distancia;
                const curva = fundura > 0 && fundura < borda ? (1 - fundura / borda) ** 2 : 0;
                mapa.data.set([128 - dx / distancia * curva * 127, 128 - dy / distancia * curva * 127, 128, 255], (y * largura + x) * 4);
            }
        }
        contexto.putImageData(mapa, 0, 0);
        document.getElementById(id)?.remove();
        filtros.insertAdjacentHTML('beforeend', `
            <filter id="${id}" x="0" y="0" width="${largura}" height="${altura}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feImage href="${tela.toDataURL()}" x="0" y="0" width="${largura}" height="${altura}" result="mapa"/>
                <feDisplacementMap in="SourceGraphic" in2="mapa" scale="${Math.round(altura * 0.9)}" xChannelSelector="R" yChannelSelector="G"/>
            </filter>`);
        elemento.style.setProperty('--lente', `url(#${id})`);
        elemento.style.setProperty('--fosco', '4px');
    };

    const observador = new ResizeObserver(mudancas => mudancas.forEach(({ target }) => curvar(target, target.dataset.lente)));
    document.querySelectorAll('[data-lente]').forEach(elemento => observador.observe(elemento));
}
