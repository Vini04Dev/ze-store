// Seção Sobre: abre e acende as frases com a rolagem.
const frases = document.querySelectorAll('.frases p');
const sobre = document.getElementById('sobre');
const acender = () => {
    const { top } = sobre.getBoundingClientRect();
    document.body.classList.toggle('escuro', top < 50);
    sobre.style.setProperty('--abre', Math.min(1, Math.max(0, 1 - top / innerHeight)).toFixed(3));
    frases.forEach(frase => {
        const altura = frase.getBoundingClientRect().top / innerHeight;
        frase.style.setProperty('--acesa', Math.min(1, Math.max(0, (0.88 - altura) / 0.3)).toFixed(3));
    });
};
addEventListener('scroll', acender, { passive: true });
acender();
