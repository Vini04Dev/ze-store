// Carrinho guardado no navegador: { id do produto: quantidade }.
import { carregarProdutos, reais } from './produtos.js';

const CHAVE = 'ze-store-carrinho';
const MAXIMO = 10;

function ler() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE)) ?? {};
    } catch {
        return {};
    }
}

const itens = ler();
let produtos = [];

document.querySelector('.barra').insertAdjacentHTML('afterend', `
    <button class="abrir-carrinho vidro" data-lente="lente-carrinho" aria-haspopup="dialog">Carrinho <span>0</span></button>`);
document.body.insertAdjacentHTML('beforeend', `
    <dialog id="carrinho" aria-labelledby="tituloCarrinho">
        <div class="carrinho-topo">
            <h2 id="tituloCarrinho">Carrinho</h2>
            <button class="fechar" aria-label="Fechar o carrinho">×</button>
        </div>
        <div class="carrinho-corpo"></div>
    </dialog>`);

const abrir = document.querySelector('.abrir-carrinho');
abrir.addEventListener('animationend', () => abrir.classList.remove('pulo'));
const painel = document.getElementById('carrinho');
const corpo = painel.querySelector('.carrinho-corpo');

const linha = ({ produto, quantidade }) => `
    <li data-id="${produto.id}">
        <img src="${produto.foto}" alt="">
        <div>
            <a href="produto.html?id=${produto.id}">${produto.nome}</a>
            <div>
                <span class="quantidade" role="group" aria-label="Quantidade de ${produto.nome}">
                    <button data-soma="-1" aria-label="Diminuir">−</button>
                    <output>${quantidade}</output>
                    <button data-soma="1" aria-label="Aumentar" ${quantidade >= MAXIMO ? 'disabled' : ''}>+</button>
                </span>
                <strong>${reais(produto.preco * quantidade)}</strong>
            </div>
            <button class="remover">Remover</button>
        </div>
    </li>`;

function mostrar() {
    const lista = produtos.filter(p => itens[p.id]).map(produto => ({ produto, quantidade: itens[produto.id] }));
    abrir.querySelector('span').textContent = lista.reduce((soma, i) => soma + i.quantidade, 0);
    const total = lista.reduce((soma, i) => soma + i.produto.preco * i.quantidade, 0);
    corpo.innerHTML = lista.length ? `
        <ul>${lista.map(linha).join('')}</ul>
        <div class="fechamento">
            <p>Total <strong>${reais(total)}</strong></p>
            <button class="botao cheio finalizar">Finalizar pedido</button>
        </div>` : `
        <div class="recado">
            <p>O carrinho está vazio.</p>
            <a class="botao cheio" href="index.html#catalogo">Ver o catálogo</a>
        </div>`;
}

function mudar(id, quantidade) {
    if (quantidade > 0) itens[id] = Math.min(MAXIMO, quantidade);
    else delete itens[id];
    localStorage.setItem(CHAVE, JSON.stringify(itens));
    mostrar();
}

// Um produto ou vários de uma vez, como nas combinações
export function adicionar(ids, quantidade = 1) {
    [ids].flat().forEach(id => mudar(id, (itens[id] ?? 0) + quantidade));
    abrir.classList.add('pulo');
    painel.showModal();
}

function finalizar() {
    Object.keys(itens).forEach(id => delete itens[id]);
    mudar();
    corpo.innerHTML = `
        <div class="recado">
            <p><strong>O pedido terminaria aqui.</strong> Esta é uma loja de demonstração: nada foi cobrado, e nenhum pedido foi enviado.</p>
            <button class="botao cheio fechar">Continuar olhando</button>
        </div>`;
}

abrir.addEventListener('click', () => {
    mostrar();
    painel.showModal();
});

painel.addEventListener('click', evento => {
    const { target } = evento;
    // Clique fora do painel, em um link ou em um botão de fechar
    if (target === painel || target.closest('.fechar, a')) painel.close();
    if (target.closest('.finalizar')) finalizar();
    const id = target.closest('li')?.dataset.id;
    if (target.dataset.soma) mudar(id, itens[id] + Number(target.dataset.soma));
    if (target.closest('.remover')) mudar(id, 0);
});

// Outra aba mudou o carrinho
window.addEventListener('storage', evento => {
    if (evento.key !== CHAVE) return;
    Object.keys(itens).forEach(id => delete itens[id]);
    Object.assign(itens, ler());
    mostrar();
});

produtos = await carregarProdutos().catch(() => []);
mostrar();
