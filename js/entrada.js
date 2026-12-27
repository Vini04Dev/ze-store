// Entrada da loja: os produtos sobem e se empilham, e o último cartão expande até virar a página.
import { limitar } from './rolagem.js';

const CARTOES = [
    { id: 1, cor: '#e2a05f', x: -22, y: 10, giro: -5 },
    { id: 14, cor: '#4564dd', x: 20, y: -12, giro: 5 },
    { id: 5, cor: '#141416', x: -8, y: -16, giro: -3 },
    { id: 19, cor: '#f2c9b8', x: 24, y: 8, giro: 6 },
    { id: 3, cor: '#35503f', x: -24, y: -4, giro: -6 },
    { id: 12, cor: '#dfb94a', x: 10, y: 14, giro: 3 },
    { id: 16, cor: '#c4c8d2', x: -12, y: -8, giro: -4 },
];

// Em milissegundos: entre um cartão e outro, com a pilha pronta e durante a expansão
const INTERVALO = 240;
const PAUSA = 550;
const EXPANSAO = 1500;

// No último cartão: quanto da largura a logo ocupa e a inclinação em graus
const LARGURA_LOGO = 0.82;
const GIRO_FINAL = -2;

const raiz = document.documentElement;
const entre = (a, b, t) => a + (b - a) * t;
const suave = t => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (10 - 20 * t)) / 2);

// Retângulo de cantos redondos com as bordas de cima e de baixo curvadas, como papel dobrando
function folha(x, y, largura, altura, raio, curva) {
    const [d, b] = [x + largura, y + altura];
    const meio = x + largura / 2;
    return `path("M${x + raio} ${y}Q${meio} ${y + curva * 2} ${d - raio} ${y}Q${d} ${y} ${d} ${y + raio}`
        + `L${d} ${b - raio}Q${d} ${b} ${d - raio} ${b}Q${meio} ${b - curva * 2} ${x + raio} ${b}Q${x} ${b} ${x} ${b - raio}L${x} ${y + raio}Q${x} ${y} ${x + raio} ${y}Z")`;
}

// Sobe girando e assenta na pilha; a folha chega curvada e volta com um leve balanço
function subir(elemento, { x, y, giro, escala = 1 }, lado, dobra) {
    const longe = innerHeight / 2 + Math.min(innerHeight * 0.56, 580);
    elemento.animate([
        { transform: `translate(${x + lado * 70}px, ${longe}px) rotate(${lado * 22}deg) scale(${escala * 1.2})` },
        { transform: `translate(${x}px, ${y}px) rotate(${giro}deg) scale(${escala})` },
    ], { duration: 1200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' });
    elemento.animate([{ clipPath: dobra(30) }, { clipPath: dobra(-9), offset: 0.45 }, { clipPath: dobra(4), offset: 0.7 }, { clipPath: dobra(0) }],
        { duration: 1300, easing: 'ease-out', fill: 'both' });
}

function cair(cartao, { x, giro }, i) {
    const lado = i % 2 ? 1 : -1;
    cartao.animate([
        { transform: `translate(${x + lado * 130}px, ${innerHeight * 1.15}px) rotate(${giro + lado * 28}deg)` },
    ], { duration: 1000, delay: (CARTOES.length - i) * 45, easing: 'cubic-bezier(0.55, 0.06, 0.68, 0.19)', fill: 'forwards' });
}

function expandir(largura, altura, miniatura) {
    const { style } = document.body;
    return new Promise(pronto => {
        const inicio = performance.now();
        requestAnimationFrame(function quadro(agora) {
            const passou = limitar((agora - inicio) / EXPANSAO);
            const t = suave(passou);
            const escala = entre(miniatura, 1, t);
            const l = entre(largura, innerWidth, t) / escala;
            const a = entre(altura, innerHeight, t) / escala;
            style.transform = `rotate(${entre(GIRO_FINAL, 0, t)}deg) scale(${escala})`;
            style.clipPath = folha((innerWidth - l) / 2, (innerHeight - a) / 2, l, a, entre(24, 0, t), Math.sin(Math.PI * t) * 34);
            if (passou < 1) requestAnimationFrame(quadro);
            else pronto();
        });
    });
}

export async function mostrarEntrada(produtos) {
    if (!raiz.classList.contains('entrando')) return;
    const { body } = document;
    // Clique, tecla ou rolagem pula direto para a expansão
    const pulo = new AbortController();
    const pulou = new Promise(pular => ['pointerdown', 'keydown', 'wheel'].forEach(evento =>
        addEventListener(evento, pular, { passive: true, signal: pulo.signal })));
    const espera = ms => Promise.race([new Promise(r => setTimeout(r, ms)), pulou]);

    const camada = document.createElement('div');
    camada.className = 'entrada';
    camada.setAttribute('aria-hidden', 'true');
    camada.innerHTML = '<p class="esquerda"><span>Zé</span></p><p class="direita"><span>Store</span></p><output>0</output><i class="linha"></i>';
    raiz.append(camada);

    const contador = camada.querySelector('output');
    const linha = camada.querySelector('.linha');
    const contar = parte => {
        contador.textContent = Math.round(parte * 100);
        linha.style.transform = `scaleX(${parte})`;
    };

    // Mesma altura do --alto no css/entrada.css
    const altura = Math.min(innerHeight * 0.56, innerWidth * 0.46, 580);
    const largura = altura * 0.8;
    const fotos = CARTOES.map(({ id }) => {
        const foto = new Image();
        foto.src = produtos.find(p => p.id === id).foto;
        return foto;
    });

    await espera(250);
    const cartoes = [];
    for (const [i, cartao] of CARTOES.entries()) {
        // Foto que demora não segura a entrada
        await Promise.race([fotos[i].decode().catch(() => {}), espera(900)]);
        const elemento = document.createElement('div');
        elemento.className = 'cartao-entrada';
        elemento.style.background = cartao.cor;
        elemento.append(fotos[i]);
        camada.append(elemento);
        cartoes.push(elemento);
        subir(elemento, cartao, i % 2 ? 1 : -1, curva => folha(0, 0, largura, altura, 16, curva));
        contar((i + 1) / (CARTOES.length + 1));
        await espera(INTERVALO);
    }

    // O último cartão é a página inteira, recortada e reduzida até a logo caber nele
    const logo = document.querySelector('.marca').getBoundingClientRect().width;
    const miniatura = largura * LARGURA_LOGO / logo;
    const [l, a] = [largura / miniatura, altura / miniatura];
    body.style.visibility = 'visible';
    subir(body, { x: 0, y: 0, giro: GIRO_FINAL, escala: miniatura }, 1, curva => folha((innerWidth - l) / 2, (innerHeight - a) / 2, l, a, 24, curva));
    contar(1);
    await espera(1200 + PAUSA - INTERVALO);

    pulo.abort();
    camada.classList.add('saindo');
    cartoes.forEach((elemento, i) => cair(elemento, CARTOES[i], i));
    body.getAnimations().forEach(animacao => animacao.cancel());
    setTimeout(() => raiz.classList.add('revelando'), EXPANSAO * 0.45);
    await expandir(largura, altura, miniatura);
    // Espera a frase terminar de aparecer antes de soltar a rolagem
    await new Promise(r => setTimeout(r, 450));

    camada.remove();
    raiz.classList.remove('entrando', 'revelando');
    body.removeAttribute('style');
}
