// La biblioteca del archivo: lo vivido y lo sabido, repartido en libros que se leen página a página.
const bookPage = (...nodes) => nodes;
// Las secciones de la crónica ([título, párrafos]) pasan a ser una página cada una.
const pagesFromSections = sections => sections.map(([title, paragraphs]) => bookPage(el('h3', '', title), ...paragraphs.map(text => el('p', '', text))));
// Los capítulos de la crónica son [título, lista]: cada hito es una página.
function pagesFromChronicle([, list]) {
  return Array.from(list.children).map(item => {
    for (const details of Array.from(item.children).filter(node => node.tagName === 'DETAILS')) details.open = true;
    return Array.from(item.children);
  });
}
function firstChapterPages() {
  return CHRONICLE_STEPS.filter(step => step.done(state.flags)).map(step =>
    bookPage(el('h3', '', step.title), el('p', '', step.text), ...(step.scene && state.flags[`scene_${step.scene}`] ? [Object.assign(chronicleScene(step.scene), { open: true })] : [])));
}
// Un libro por capítulo vivido, más el de Mara y el del mundo.
function libraryBooks() {
  const chapters = [
    [1, firstChapterPages], [2, () => pagesFromChronicle(chronicleChapterTwo())], [3, () => pagesFromChronicle(chronicleChapterThree())],
    [4, () => pagesFromChronicle(chronicleChapterFour())]
  ].filter(([number]) => number <= mainChapter());
  return [
    ...chapters.map(([number, pages]) => ({ title: chapterName(number), spine: `Capítulo ${chapterNumber(number)}`, pages })),
    { title: 'Mara', spine: 'Personajes', pages: () => pagesFromSections([...CHRONICLE_MARA, ...chronicleMaraNow()]) },
    { title: 'El mundo', spine: 'Lugares y pueblos', pages: () => pagesFromSections([...chronicleWorldNow(), ...CHRONICLE_WORLD]) }
  ];
}
const reading = { pages: [], page: 0, title: '' };
function renderPage() {
  document.querySelector('#book-title').textContent = reading.title;
  const body = document.querySelector('#book-page');
  body.replaceChildren(...reading.pages[reading.page]);
  body.scrollTop = 0;
  document.querySelector('#book-number').textContent = `Página ${reading.page + 1} de ${reading.pages.length}`;
  document.querySelector('#book-previous').disabled = reading.page === 0;
  document.querySelector('#book-next').disabled = reading.page >= reading.pages.length - 1;
}
function turnPage(step) {
  reading.page = Math.max(0, Math.min(reading.pages.length - 1, reading.page + step));
  renderPage();
}
function openBook(book) {
  const pages = book.pages();
  Object.assign(reading, { pages: pages.length ? pages : [bookPage(el('p', '', 'Este libro aún tiene las páginas en blanco.'))], page: 0, title: book.title });
  renderPage();
  const dialog = document.querySelector('#book-dialog');
  if (!dialog.open) dialog.showModal();
}
function openArchive() {
  const shelf = el('div', 'bookshelf');
  shelf.append(...libraryBooks().map(book => {
    const button = choiceButton('', 'book-spine', () => openBook(book));
    button.append(el('small', '', book.spine), el('strong', '', book.title));
    return button;
  }));
  const relics = !state.flags.curseKnown ? [el('p', 'choice-label', 'Para investigar las reliquias, antes hay que saber qué le pasa al rey.')]
    : [choiceButton(visitLabel('archive', 'Investigar las reliquias con la archivista'), 'sheet-main', () => { closeChamber(); visitPlace('archive', 'c4Archive'); })];
  dialogOf('El archivo', el('p', '', 'Estantes hasta el techo. Leer no cuesta nada.'), shelf, ...relics, choiceButton('Salir', 'choice-again', closeChamber));
}
document.querySelector('#book-previous').addEventListener('click', () => turnPage(-1));
document.querySelector('#book-next').addEventListener('click', () => turnPage(1));
document.querySelector('#book-dialog').addEventListener('keydown', event => {
  event.stopPropagation();
  if (event.key === 'ArrowLeft') turnPage(-1);
  if (event.key === 'ArrowRight') turnPage(1);
});
