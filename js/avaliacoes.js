// Avaliações e as frases da seção Sobre.
const AVALIACOES = [
    { cliente: 'Italo', produto: 3, nota: 5, texto: 'Jaqueta muito boa, tecido excelente e a modelagem é show demais!' },
    { cliente: 'Mariana', produto: 18, nota: 5, texto: 'Produto de altíssima qualidade! Super confortável e chegou antes do prazo.' },
    { cliente: 'Rafael', produto: 11, nota: 5, texto: 'Troquei o HD antigo por ele e o computador liga em segundos.' },
    { cliente: 'Gabriella', produto: 5, nota: 5, texto: 'Linda e super resistente. Vale cada centavo, recomendo demais!' },
    { cliente: 'Thiago', produto: 12, nota: 4, texto: 'Ótimo custo-benefício. Coube a minha biblioteca inteira de jogos.' },
    { cliente: 'Fernanda', produto: 17, nota: 5, texto: 'Tecido maravilhoso, caimento perfeito. Já quero outra!' },
    { cliente: 'Lucas', produto: 1, nota: 5, texto: 'Muito espaçosa e elegante. Ideal para o dia a dia.' },
    { cliente: 'Juliana', produto: 19, nota: 5, texto: 'Leve e fresquinha, virou a minha preferida para treinar.' },
];

export function iniciarAvaliacoes(produtos) {
    const lista = document.getElementById('listaAvaliacoes');
    lista.innerHTML = AVALIACOES.map(({ cliente, produto, nota, texto }) => {
        const p = produtos.find(item => item.id === produto);
        return `
            <figure class="avaliacao">
                <blockquote>${texto}</blockquote>
                <figcaption>
                    <img src="${p.foto}" alt="" loading="lazy">
                    <div><strong>${cliente}</strong> deu nota ${nota}<br><a href="produto.html?id=${p.id}">${p.nome}</a></div>
                </figcaption>
            </figure>`;
    }).join('');

    document.querySelector('.setas').addEventListener('click', ({ target }) => {
        const sentido = Number(target.dataset.sentido);
        if (!sentido) return;
        const { scrollLeft, clientWidth, scrollWidth } = lista;
        const passo = lista.children[1].offsetLeft - lista.children[0].offsetLeft;
        const noFim = sentido > 0 ? scrollLeft + clientWidth >= scrollWidth - 10 : scrollLeft < 10;
        // Chegando ao fim, dá a volta
        const destino = noFim ? (sentido > 0 ? 0 : scrollWidth) : scrollLeft + passo * sentido;
        lista.scrollTo({ left: destino, behavior: 'smooth' });
    });

    // Cada frase acende conforme sobe na tela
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
}
