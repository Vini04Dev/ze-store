// Roda dos mais bem avaliados: a rolagem gira os produtos e o da frente aparece no centro.
import { reais } from './produtos.js';

const QUANTOS = 7;

export function iniciarRoda(produtos) {
    const secao = document.getElementById('roda');
    const palco = secao.querySelector('.roda-palco');
    const titulo = secao.querySelector('h2');
    const centro = secao.querySelector('.roda-centro');
    const melhores = [...produtos].sort((a, b) => b.nota - a.nota || b.avaliacoes - a.avaliacoes).slice(0, QUANTOS);

    palco.insertAdjacentHTML('beforeend', melhores.map(p => `
        <a class="roda-item" href="produto.html?id=${p.id}" aria-label="${p.nome}"><img src="${p.foto}" alt=""></a>`).join(''));
    const itens = [...palco.querySelectorAll('.roda-item')];
    let atual = -1;
    let tom = '';

    function girar() {
        const { top } = palco.getBoundingClientRect();
        const inicio = titulo.getBoundingClientRect().bottom;
        const percurso = secao.getBoundingClientRect().bottom - inicio - palco.offsetHeight;
        const andou = Math.min(1, Math.max(0, -inicio / percurso)) * (QUANTOS - 1);

        // Cada produto descansa um pouco na frente antes de dar lugar ao próximo
        const passo = Math.floor(andou);
        const resto = Math.min(1, Math.max(0, (andou - passo - 0.25) / 0.5));
        const volta = passo + resto * resto * (3 - 2 * resto);

        itens.forEach((item, i) => {
            const angulo = (i - volta) / QUANTOS * Math.PI * 2;
            const perto = (Math.cos(angulo) + 1) / 2;
            const x = Math.sin(angulo) * Math.min(innerWidth * 0.37, innerHeight * 0.72);
            const y = (perto - 0.5) * innerHeight * 0.56;
            item.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(0.42 + perto * 0.72).toFixed(3)}) rotate(${(Math.sin(angulo) * 9).toFixed(1)}deg)`;
            item.style.zIndex = Math.round(perto * 40);
            item.style.opacity = (0.35 + perto * 0.65).toFixed(2);
        });

        const naTela = top < innerHeight * 0.5 && top > -innerHeight * 0.5;
        const indice = Math.round(volta);
        const novoTom = naTela ? melhores[indice].categoria : '';
        if (novoTom !== tom) document.body.dataset.tom = tom = novoTom;
        if (indice === atual) return;
        atual = indice;
        const p = melhores[atual];
        centro.innerHTML = `
            <div>
                <h3>${p.nome}</h3>
                <p>Nota ${p.nota.toLocaleString('pt-BR')} em ${p.avaliacoes} avaliações, por ${reais(p.preco)}</p>
                <a class="botao cheio" href="produto.html?id=${p.id}">Ver produto</a>
            </div>`;
    }

    addEventListener('scroll', girar, { passive: true });
    addEventListener('resize', girar);
    girar();
}
