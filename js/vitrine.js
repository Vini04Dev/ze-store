// Vitrine: a rolagem escolhe a categoria e move as palavras do fundo.
import { reais } from './produtos.js';

const CENAS = [
    { categoria: 'Roupas', titulo: 'Para vestir <span>todo dia.</span>', texto: 'Jaquetas, camisetas e mochilas que vão bem na rua, no trabalho e na viagem.', fotos: [3, 16, 1], palavras: ['Jaqueta Camiseta Mochila', 'Blusa Capa Algodão Fleece', 'Raglan Capuz Jaqueta', 'Mochila Camiseta Blusa'] },
    { categoria: 'Eletrônicos', titulo: 'Seu setup <span>em outro nível.</span>', texto: 'Monitores, SSDs e HDs para jogar, trabalhar e guardar tudo.', fotos: [14, 12, 11], palavras: ['Monitor SSD Full HD', '144 Hz QLED 4 TB USB 3.0', 'Setup Monitor Gamer', 'SSD HD Externo Curvo'] },
    { categoria: 'Joias', titulo: 'O detalhe <span>que faz o look.</span>', texto: 'Pulseiras, anéis e alianças para usar ou dar de presente.', fotos: [5, 6, 8], palavras: ['Pulseira Anel Aliança', 'Ouro Prata Rosé Brilho', 'Anel Pulseira Presente', 'Prata Aliança Ouro'] },
];

export function iniciarVitrine(produtos) {
    const secao = document.getElementById('vitrine');
    const palco = secao.querySelector('.vitrine-palco');
    const foto = id => `<img src="${produtos.find(p => p.id === id).foto}" alt="">`;
    const menorPreco = categoria => reais(Math.min(...produtos.filter(p => p.categoria === categoria).map(p => p.preco)));

    palco.innerHTML = CENAS.map(c => `
        <div class="palavras" aria-hidden="true">${c.palavras.map(p => `<span>${p} ${p}</span>`).join('')}</div>`).join('')
        + CENAS.map(c => `
        <div class="cena">
            <div class="cena-texto">
                <h2>${c.titulo}</h2>
                <p>${c.texto} A partir de ${menorPreco(c.categoria)}.</p>
                <a class="botao cheio" href="#catalogo" data-categoria="${c.categoria}">Ver ${c.categoria.toLowerCase()}</a>
            </div>
            <div class="cena-fotos">${c.fotos.map(foto).join('')}</div>
        </div>`).join('')
        + `<div class="filtros vidro" data-lente="lente-vitrine" role="group" aria-label="Categoria em destaque">${CENAS.map(c => `<button>${c.categoria}</button>`).join('')}</div>`;

    const cenas = [...palco.querySelectorAll('.cena')];
    const palavras = [...palco.querySelectorAll('.palavras')];
    const botoes = [...palco.querySelectorAll('.filtros button')];
    const percurso = () => secao.offsetHeight - palco.offsetHeight;
    let atual = -1;
    let tom = '';

    function acompanhar() {
        const topo = secao.getBoundingClientRect().top;
        const andou = Math.min(1, Math.max(0, -topo / percurso()));
        const indice = Math.min(CENAS.length - 1, Math.floor(andou * CENAS.length));
        palco.style.setProperty('--anda', andou.toFixed(4));
        palco.style.setProperty('--parte', (andou * CENAS.length - indice).toFixed(3));
        const naTela = topo < innerHeight * 0.55 && topo > -secao.offsetHeight + innerHeight * 0.45;
        const novoTom = naTela ? CENAS[indice].categoria : '';
        if (novoTom !== tom) document.body.dataset.tom = tom = novoTom;
        if (indice === atual) return;
        atual = indice;
        cenas.forEach((cena, i) => {
            cena.classList.toggle('atual', i === atual);
            cena.classList.toggle('passou', i < atual);
            cena.inert = i !== atual;
        });
        palavras.forEach((p, i) => p.classList.toggle('atual', i === atual));
        botoes.forEach((b, i) => b.setAttribute('aria-pressed', i === atual));
    }

    botoes.forEach((botao, i) => botao.addEventListener('click', () => {
        const inicio = secao.getBoundingClientRect().top + scrollY;
        scrollTo({ top: inicio + percurso() * (i + 0.5) / CENAS.length });
    }));
    addEventListener('scroll', acompanhar, { passive: true });
    addEventListener('resize', acompanhar);
    acompanhar();
}
