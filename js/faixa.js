// Repete os recados da faixa para ela correr sem emenda.
const trilho = document.querySelector('.faixa div');
const lista = trilho.firstElementChild;

for (let i = 0; i < 3; i++) {
    const copia = lista.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    trilho.append(copia);
}
