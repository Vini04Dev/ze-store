// Catálogo com filtro por categoria e ordem.
import { cartao } from './produtos.js';

const ORDENS = {
    padrao: (a, b) => a.id - b.id,
    menor: (a, b) => a.preco - b.preco,
    maior: (a, b) => b.preco - a.preco,
    nota: (a, b) => b.nota - a.nota,
};

export function iniciarCatalogo(produtos) {
    const escolha = { categoria: '', ordem: 'padrao' };
    const grade = document.getElementById('produtos');

    function mostrar() {
        grade.innerHTML = produtos
            .filter(p => !escolha.categoria || p.categoria === escolha.categoria)
            .sort(ORDENS[escolha.ordem])
            .map(cartao).join('');
        for (const botao of document.querySelectorAll('#catalogo [data-grupo] button')) {
            const { grupo } = botao.parentElement.dataset;
            botao.setAttribute('aria-pressed', botao.dataset.valor === escolha[grupo]);
        }
    }

    // Qualquer elemento com data-categoria, em qualquer seção, abre o catálogo já filtrado
    document.addEventListener('click', ({ target }) => {
        const botao = target.closest('[data-grupo] button');
        const atalho = target.closest('a[data-categoria]');
        if (botao) escolha[botao.parentElement.dataset.grupo] = botao.dataset.valor;
        else if (atalho) escolha.categoria = atalho.dataset.categoria;
        else return;
        mostrar();
    });
    mostrar();
}
