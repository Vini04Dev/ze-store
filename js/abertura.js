// Abertura: a logo encolhe e entra na barra com a rolagem.
// Tudo sai da posição da página, então rolar de volta faz o caminho inverso.
import { seguirRolagem } from './rolagem.js';

export function iniciarAbertura() {
    const palco = document.querySelector('.palco');
    const marca = document.querySelector('.marca');

    // Tamanho e posição da logo grande; o css/abertura.css usa as mesmas medidas para a frase
    function medir() {
        const largura = Math.min(innerHeight * 0.54, innerWidth * 0.42, 520);
        const altura = largura * marca.offsetHeight / marca.offsetWidth;
        const naBarra = marca.offsetTop + parseFloat(getComputedStyle(marca).getPropertyValue('--topo'));
        marca.style.setProperty('--razao', largura / marca.offsetWidth);
        marca.style.setProperty('--descida', `${innerHeight * 0.445 - altura / 2 - naBarra}px`);
    }

    addEventListener('resize', medir);
    medir();
    seguirRolagem({
        alvo: () => Math.min(1, scrollY / (innerHeight * 0.85)),
        suavidade: 0.14,
        precisao: 0.001,
        mostrar(avanco) {
            const entrou = Math.min(1, avanco / 0.8);
            palco.style.setProperty('--p', avanco.toFixed(4));
            marca.style.setProperty('--entrou', (entrou * entrou * (3 - 2 * entrou)).toFixed(4));
        },
    });
}
