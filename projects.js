for (const carousel of document.querySelectorAll('[data-carousel]')) {
  const slides = [...carousel.querySelectorAll(':scope > img, :scope > picture')];
  const count = carousel.querySelector('[data-slide-count]');
  let current = 0;

  carousel.addEventListener('click', () => {
    slides[current].hidden = true;
    current = (current + 1) % slides.length;
    slides[current].hidden = false;
    count.textContent = `${current + 1} / ${slides.length}`;
  });
}

if (matchMedia('(any-pointer: fine)').matches) {
  const cursorColors = ['red', 'coral', 'blue', 'lime', 'pink', 'gray'];
  const cursors = cursorColors.map(color => {
    const image = new Image();
    image.src = `assets/${color}-cursor.png${color === 'red' ? '?v=2' : ''}`;
    return image;
  });
  let currentCursor = 0;

  document.addEventListener('click', () => {
    const offset = 1 + Math.floor(Math.random() * (cursors.length - 1));
    currentCursor = (currentCursor + offset) % cursors.length;
    document.body.style.setProperty('--square-cursor', `url("${cursors[currentCursor].src}") 10 10`);
  });
}
