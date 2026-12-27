// Produtos: carrega a lista e monta as partes que aparecem em mais de uma página.
const FOTOS = 'https://fakestoreapi.com/img/';

export async function carregarProdutos() {
    const resposta = await fetch('dados/produtos.json');
    if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
    return (await resposta.json()).map(p => ({ ...p, foto: FOTOS + p.foto }));
}

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const reais = valor => moeda.format(valor);

export const nota = p => {
    const numero = p.nota.toLocaleString('pt-BR', { minimumFractionDigits: 1 });
    return `<p class="nota" aria-label="Nota ${numero} de 5, ${p.avaliacoes} avaliações"><b>★</b> ${numero} (${p.avaliacoes})</p>`;
};

export function selo(produto) {
    if (!produto.antigo) return '';
    return `<span class="selo">${Math.round((1 - produto.preco / produto.antigo) * 100)}% off</span>`;
}

export const precos = p => `
    <div class="precos"><strong>${reais(p.preco)}</strong>${p.antigo ? `<s>${reais(p.antigo)}</s>` : ''}</div>`;

export const cartao = p => `
    <article class="cartao">
        ${selo(p)}
        <div class="foto"><img src="${p.foto}" alt="" loading="lazy"></div>
        <div class="dados">
            <h3><a href="produto.html?id=${p.id}">${p.nome}</a></h3>
            ${nota(p)}
            ${precos(p)}
        </div>
    </article>`;
