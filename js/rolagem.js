// O que as animações ligadas à rolagem têm em comum.
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Aparelhos de toque recebem animações mais leves; o CSS usa a mesma condição.
// A largura não conta: uma janela estreita no computador tem as animações completas.
export const leve = matchMedia('(hover: none) and (pointer: coarse)').matches;

// Tamanho da tela. No celular a altura é a menor, com as barras do navegador abertas,
// para nada pular quando elas somem durante a rolagem.
const regua = document.createElement('div');
regua.style.cssText = 'position: fixed; top: 0; width: 0; height: 100svh; visibility: hidden';
document.body.append(regua);
export const tela = {};
const medirTela = () => Object.assign(tela, { largura: innerWidth, altura: regua.offsetHeight });
addEventListener('resize', medirTela);
medirTela();

export const limitar = (valor, minimo = 0, maximo = 1) => Math.min(maximo, Math.max(minimo, valor));

// Leva um valor aos poucos até onde a rolagem pede e chama mostrar(valor) a cada quadro.
// Quando o valor chega, os quadros param até a próxima rolagem.
export function seguirRolagem({ alvo, suavidade, precisao, mostrar }) {
    let atual = null;
    let rodando = false;

    function quadro() {
        const destino = alvo();
        const falta = destino - (atual ?? destino);
        rodando = !parado && Math.abs(falta) > precisao;
        atual = rodando ? atual + falta * suavidade : destino;
        mostrar(atual);
        if (rodando) requestAnimationFrame(quadro);
    }

    function acordar() {
        if (rodando) return;
        rodando = true;
        requestAnimationFrame(quadro);
    }

    addEventListener('scroll', acordar, { passive: true });
    addEventListener('resize', acordar);
    acordar();
}
