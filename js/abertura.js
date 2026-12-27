// Abertura: a logo encolhe e entra na barra com a rolagem.
// Tudo sai da posição da página, então rolar de volta faz o caminho inverso.
import { seguirRolagem, tela } from './rolagem.js';

export function iniciarAbertura() {
    const palco = document.querySelector('.palco');
    const marca = document.querySelector('.marca');

    // Tamanho e posição da logo grande; o css/abertura.css usa as mesmas medidas para a frase
    function medir() {
        const largura = Math.min(tela.altura * 0.54, tela.largura * (tela.largura > 820 ? 0.42 : 0.72), 520);
        const altura = largura * marca.offsetHeight / marca.offsetWidth;
        const estilo = getComputedStyle(marca);
        marca.style.setProperty('--razao', largura / parseFloat(estilo.getPropertyValue('--pequena')));
        marca.style.setProperty('--descida', `${tela.altura * 0.445 - altura / 2 - parseFloat(estilo.getPropertyValue('--topo'))}px`);
    }

    addEventListener('resize', medir);
    medir();
    seguirRolagem({
        alvo: () => Math.min(1, scrollY / (tela.altura * 0.85)),
        suavidade: 0.14,
        precisao: 0.001,
        mostrar(avanco) {
            const entrou = Math.min(1, avanco / 0.8);
            palco.style.setProperty('--p', avanco.toFixed(4));
            marca.style.setProperty('--entrou', (entrou * entrou * (3 - 2 * entrou)).toFixed(4));
        },
    });
}
