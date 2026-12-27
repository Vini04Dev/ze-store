// Faixa: repete os recados para ela correr sem emenda.
export function iniciarFaixa() {
    const trilho = document.querySelector('.faixa div');
    const lista = trilho.firstElementChild;

    for (let i = 0; i < 3; i++) {
        const copia = lista.cloneNode(true);
        copia.setAttribute('aria-hidden', 'true');
        trilho.append(copia);
    }
}
