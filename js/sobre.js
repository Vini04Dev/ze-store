// Seção Sobre e convite final: abrem, acendem e giram com a rolagem.
const frases = document.querySelectorAll('.frases p');
// Separa as palavras; o CSS acende uma por vez conforme --acesa sobe
frases.forEach(frase => {
    const palavras = [...frase.childNodes].flatMap(no => no.nodeType === Node.TEXT_NODE
        ? no.textContent.split(/(?<=\s)/).map(texto => Object.assign(document.createElement('span'), { textContent: texto }))
        : [no]);
    palavras.forEach((palavra, i) => palavra.style.setProperty('--n', (i / palavras.length).toFixed(3)));
    frase.replaceChildren(...palavras);
});

const selo = document.querySelector('.selo-giro');
const sobre = document.getElementById('sobre');
const acender = () => {
    const { top } = sobre.getBoundingClientRect();
    selo.style.setProperty('--giro', (selo.getBoundingClientRect().top * -0.09).toFixed(1));
    document.body.classList.toggle('escuro', top < 50);
    sobre.style.setProperty('--abre', Math.min(1, Math.max(0, 1 - top / innerHeight)).toFixed(3));
    frases.forEach(frase => {
        const altura = frase.getBoundingClientRect().top / innerHeight;
        frase.style.setProperty('--acesa', Math.min(1, Math.max(0, (0.9 - altura) / 0.4)).toFixed(3));
    });
};
addEventListener('scroll', acender, { passive: true });
acender();
