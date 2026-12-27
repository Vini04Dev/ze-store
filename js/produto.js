// Página de um produto: produto.html?id=3
import { adicionar, MAXIMO } from './carrinho.js';
import { carregarProdutos, cartao, nota, precos, reais, selo } from './produtos.js';
import { limitar } from './rolagem.js';
import './vidro.js';

const PARCELAS = 12;
const area = document.getElementById('produto');

function mostrar(produto) {
    document.title = `${produto.nome} | Zé Store`;
    document.body.dataset.tom = produto.categoria;
    area.innerHTML = `
        <div class="foto">${selo(produto)}<img src="${produto.foto}" alt="${produto.nome}"></div>
        <div class="ficha">
            <a class="voltar" href="index.html#catalogo">${produto.categoria}</a>
            <h1>${produto.nome}</h1>
            ${nota(produto)}
            <div class="compra vidro">
                ${precos(produto)}
                <p>ou ${PARCELAS}x de ${reais(produto.preco / PARCELAS)} sem juros</p>
                <div>
                    <span class="quantidade" role="group" aria-label="Quantidade">
                        <button data-soma="-1" aria-label="Diminuir">−</button>
                        <output>1</output>
                        <button data-soma="1" aria-label="Aumentar">+</button>
                    </span>
                    <button class="botao cheio" id="adicionar">Adicionar ao carrinho</button>
                </div>
            </div>
            <p class="descricao">${produto.descricao}</p>
            <ul>
                <li>Frete grátis</li>
                <li>Em estoque</li>
                <li>30 dias para devolução</li>
            </ul>
        </div>`;

    const quantidade = area.querySelector('output');
    area.querySelector('.quantidade').addEventListener('click', ({ target }) => {
        const soma = Number(target.dataset.soma ?? 0);
        quantidade.value = limitar(Number(quantidade.value) + soma, 1, MAXIMO);
    });
    area.querySelector('#adicionar').addEventListener('click', () => adicionar(produto.id, Number(quantidade.value)));
}

function mostrarRelacionados(produtos, atual) {
    const lista = produtos.filter(p => p.categoria === atual.categoria && p.id !== atual.id).slice(0, 4);
    const secao = document.getElementById('relacionados');
    secao.querySelector('.grade').innerHTML = lista.map(cartao).join('');
    secao.hidden = !lista.length;
}

try {
    const produtos = await carregarProdutos();
    const produto = produtos.find(p => p.id === Number(new URLSearchParams(location.search).get('id')));
    if (produto) {
        mostrar(produto);
        mostrarRelacionados(produtos, produto);
    } else {
        area.innerHTML = '<p class="vazio">Este produto não existe. <a href="index.html#catalogo">Ver o catálogo</a></p>';
    }
} catch {
    area.innerHTML = '<p class="vazio">Não foi possível carregar o produto. Recarregue a página para tentar de novo.</p>';
}
