// Seção Sobre e convite final: abrem, acendem e giram com a rolagem.
import { leve, limitar, tela } from './rolagem.js';

// Põe cada palavra em um elemento; o CSS acende uma por vez conforme --acesa sobe
function separarPalavras(frase) {
    const palavras = [...frase.childNodes].flatMap(no => no.nodeType === Node.TEXT_NODE
        ? no.textContent.split(/(?<=\s)/).map(texto => Object.assign(document.createElement('span'), { textContent: texto }))
        : [no]);
    palavras.forEach((palavra, i) => palavra.style.setProperty('--n', (i / palavras.length).toFixed(3)));
    frase.replaceChildren(...palavras);
}

export function iniciarSobre() {
    const secao = document.getElementById('sobre');
    const selo = document.querySelector('.selo-giro');
    const frases = document.querySelectorAll('.frases p');

    function acompanhar() {
        const { top } = secao.getBoundingClientRect();
        document.body.classList.toggle('escuro', top < 50);
        // Longe da tela não há o que mover
        if (top > tela.altura * 1.5) return;
        if (!leve) secao.style.setProperty('--abre', limitar(1 - top / tela.altura).toFixed(3));
        selo.style.setProperty('--giro', (selo.getBoundingClientRect().top * -0.09).toFixed(1));
        frases.forEach(frase => {
            const altura = frase.getBoundingClientRect().top / tela.altura;
            frase.style.setProperty('--acesa', limitar((0.9 - altura) / 0.4).toFixed(3));
        });
    }

    frases.forEach(separarPalavras);
    addEventListener('scroll', acompanhar, { passive: true });
    addEventListener('resize', acompanhar);
    acompanhar();
}
