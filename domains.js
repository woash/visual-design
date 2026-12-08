const section = document.querySelector('.domains');
const field = section.querySelector('.domain-field');
const domains = [...section.querySelectorAll('[data-domain]')];
const card = section.querySelector('.domain-project');
const image = card.querySelector('img');
const toggle = section.querySelector('.pause-domains');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const projects = [
  {
    image: 'toddle-79.png',
    alt: 'Toddle’s colorful isometric curriculum icons',
    domains: ['editorial', 'illustration'],
  },
  {
    image: 'south-bombay-wayfinding.gif',
    still: 'south-bombay-still.jpg',
    alt: 'Wayfinding graphics over a historic South Bombay street photograph',
    domains: ['wayfinding', 'iconography'],
  },
  {
    image: 'tedx-76.png',
    alt: 'Make Data More Human infographic mockups on blue',
    domains: ['editorial', 'typography'],
  },
  {
    image: 'hosh-still.jpg',
    alt: 'Hosh Makeup’s green wordmark on black',
    domains: ['branding', 'typography'],
  },
  {
    image: 'behind-the-shelf-2.png',
    alt: 'Behind the Shelf exhibition print material with red typography',
    domains: ['editorial', 'typography'],
  },
  {
    image: 'passport-stamp-colorways.png',
    alt: 'New York City 7 train stamp in four ink colors',
    domains: ['illustration', 'iconography'],
  },
  {
    image: 'moonshine-honey.jpg',
    alt: 'Gold foil bee and flower illustrations on Moonshine Honey packaging',
    domains: ['branding', 'illustration'],
  },
  {
    image: 'darzi-still.jpg',
    alt: 'Darzi’s generative interface with glowing rings and letterforms',
    domains: ['code', 'typography'],
  },
  {
    image: 'behind-shelf-projection-2.gif',
    still: 'behind-shelf-projection-2.jpg',
    alt: 'Meena and Jig projection animation from Behind the Shelf',
    domains: ['code', 'three-d'],
  },
  {
    image: 'intoxicate-still.jpg',
    alt: 'MIST motion imagery with magenta petals on a dark background',
    domains: ['branding', 'typography'],
  },
];

let current;
let previewQueue = [];
let nextCycle;
let reveal;
let visible = false;
let paused = false;
let glimpses = 0;
let lastSkills = [];
const squares = [...domains, ...field.querySelectorAll('.speck')];
const cells = new Map();

function measureGrid() {
  const { width, height } = field.getBoundingClientRect();
  const cell = 10;
  const cols = Math.floor(width / cell);
  const rows = Math.floor(height / cell);
  return { width, height, cell, cols, rows, left: (width - cols * cell) / 2, top: (height - rows * cell) / 2 };
}

function pointOnGrid(board, col, row) {
  return [board.left + col * board.cell, board.top + row * board.cell];
}

function placeSquare(square, board, col, row) {
  const [x, y] = pointOnGrid(board, col, row);
  square.style.setProperty('--x', `${x / board.width * 100}%`);
  square.style.setProperty('--y', `${y / board.height * 100}%`);
}

function scatterSquares() {
  const reflectX = Math.random() < .5;
  const reflectY = Math.random() < .5;
  const occupied = [];
  const board = measureGrid();
  const offset = limit => (Math.random() * 2 - 1) * limit;

  function place(element, x, y) {
    const col = Math.floor(x / 100 * board.cols);
    const row = Math.floor(y / 100 * board.rows);
    occupied.push([x, y]);
    cells.set(element, { col, row });
    placeSquare(element, board, col, row);
    element.style.setProperty('--pop-delay', `${Math.random() * 220}ms`);
  }

  const anchors = [
    [20, 26], [48, 76], [24, 65], [22, 47],
    [79, 28], [48, 25], [68, 49], [79, 74],
  ];
  domains.forEach((button, index) => {
    const [x, y] = anchors[index];
    place(button, (reflectX ? 100 - x : x) + offset(3), (reflectY ? 100 - y : y) + offset(3));
  });

  squares.slice(domains.length).forEach(square => {
    const samples = Array.from({ length: 12 }, () => {
      const x = 9 + Math.random() * 82;
      const y = 10 + Math.random() * 80;
      const clearance = Math.min(...occupied.map(([otherX, otherY]) => Math.hypot(x - otherX, y - otherY)));
      return { x, y, clearance };
    });
    const { x, y } = samples.sort((a, b) => b.clearance - a.clearance)[0];
    place(square, x, y);
  });

  field.classList.add('is-scattered');
}

scatterSquares();

function sizeLabels() {
  const unit = measureGrid().cell;
  domains.forEach(button => {
    const textWidth = parseFloat(getComputedStyle(button.querySelector('span')).width);
    const width = Math.max(2 * unit, Math.ceil((textWidth + 8) / unit) * unit);
    button.style.setProperty('--label-width', `${width}px`);
  });
}

sizeLabels();
document.fonts.ready.then(sizeLabels);

function stepSquare() {
  const board = measureGrid();
  const candidates = squares.filter(square => !square.matches('.is-peeking, .is-gathered, :hover, :focus'));
  if (!candidates.length) return;
  const square = candidates[Math.floor(Math.random() * candidates.length)];
  const { col, row } = cells.get(square);
  const positions = [[col - 1, row], [col + 1, row], [col, row - 1], [col, row + 1]].filter(([x, y]) => {
    if (x < 4 || x >= board.cols - 4 || y < 3 || y >= board.rows - 3) return false;
    return [...cells].every(([other, spot]) => other === square ||
      Math.abs(spot.col - x) * board.cell >= 94 || Math.abs(spot.row - y) * board.cell >= 29);
  });
  if (!positions.length) return;
  const [x, y] = positions[Math.floor(Math.random() * positions.length)];
  cells.set(square, { col: x, row: y });
  placeSquare(square, board, x, y);
}

function positionProject(project) {
  const { width, height } = field.getBoundingClientRect();
  const board = measureGrid();
  const pair = project.domains.map(domain => domains.find(button => button.dataset.domain === domain));
  const homes = pair.map(button => {
    const { col, row } = cells.get(button);
    return pointOnGrid(board, col, row);
  });
  const labelsSize = pair.map(button => ({
    width: parseFloat(button.style.getPropertyValue('--label-width')),
    height: 2 * board.cell,
  }));
  const obstacles = squares.filter(square => !pair.includes(square)).map(square => {
    const { col, row } = cells.get(square);
    const [x, y] = pointOnGrid(board, col, row);
    return { left: x - 13, right: x + 13, top: y - 13, bottom: y + 13 };
  });
  const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

  card.style.removeProperty('--preview-limit');
  const preferredWidth = card.getBoundingClientRect().width;
  let nearest;
  const sizes = [...new Set([1, .86, .7, .55].map(scale =>
    Math.max(1, Math.floor(preferredWidth * scale / (4 * board.cell)))))];
  for (const units of sizes) {
    const w = units * 4 * board.cell;
    const h = units * 3 * board.cell;
    for (const [leftSide, topSide] of [[-1, 1], [1, -1], [-1, -1], [1, 1]]) {
      const sides = [[leftSide, topSide], [-leftSide, -topSide]];
      for (let col = 1; col < board.cols - 1; col += 1) {
        for (let row = 1; row < board.rows - 1; row += 1) {
          const [left, top] = pointOnGrid(board, col, row);
          const x = left + w / 2;
          const y = top + h / 2;
          const labels = sides.map(([sx, sy], index) => [
            x + sx * (w / 2 + labelsSize[index].width / 2),
            y + sy * (h / 2 + labelsSize[index].height / 2),
          ]);
          const boxes = labels.map(([lx, ly], index) => ({
            left: lx - labelsSize[index].width / 2, right: lx + labelsSize[index].width / 2,
            top: ly - labelsSize[index].height / 2, bottom: ly + labelsSize[index].height / 2,
          }));
          boxes.push({ left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2 });
          if (boxes.some(box => box.left < 2 || box.right > width - 2 || box.top < 2 ||
            box.bottom > height - 2 || obstacles.some(obstacle => overlaps(box, obstacle)))) continue;
          const distance = labels.reduce((sum, [lx, ly], index) =>
            sum + Math.hypot(lx - homes[index][0], ly - homes[index][1]), 0);
          const score = distance + (1 - w / preferredWidth) * 155;
          if (!nearest || score < nearest.score) nearest = { x, y, w, labels, score };
        }
      }
    }
  }
  if (!nearest) return false;
  card.style.setProperty('--preview-limit', `${nearest.w}px`);
  card.style.setProperty('--project-x', `${nearest.x}px`);
  card.style.setProperty('--project-y', `${nearest.y}px`);
  pair.forEach((button, index) => {
    const [x, y] = nearest.labels[index];
    button.style.setProperty('--dock-x', `${x}px`);
    button.style.setProperty('--dock-y', `${y}px`);
    button.classList.add('is-gathered');
  });
  return true;
}

function showProject(project, animate) {
  window.clearTimeout(reveal);
  field.classList.toggle('is-animated', animate);
  field.classList.remove('is-open');
  card.setAttribute('aria-hidden', 'true');
  domains.forEach(button => button.classList.remove('is-gathered', 'is-peeking'));

  function gather() {
    current = project;
    image.src = `assets/${reducedMotion.matches && project.still ? project.still : project.image}`;
    image.alt = project.alt;
    if (!positionProject(project)) {
      showSkill();
      return;
    }
    function openCard() {
      field.classList.add('is-open');
      card.removeAttribute('aria-hidden');
    }
    if (animate) reveal = window.setTimeout(openCard, 700);
    else openCard();
  }

  if (animate) reveal = window.setTimeout(gather, 380);
  else gather();
}

function showSkill() {
  window.clearTimeout(reveal);
  field.classList.remove('is-open');
  card.setAttribute('aria-hidden', 'true');
  domains.forEach(button => button.classList.remove('is-gathered', 'is-peeking'));
  const choices = domains.filter(button => Math.random() < .58);
  const selected = choices.length ? choices : [domains[Math.floor(Math.random() * domains.length)]];
  if (selected.length === lastSkills.length && selected.every(button => lastSkills.includes(button))) {
    const extra = domains.find(button => !selected.includes(button));
    if (extra) selected.push(extra);
    else selected.shift();
  }
  lastSkills = selected;
  selected.forEach(button => button.classList.add('is-peeking'));
}

function nextProject() {
  if (!previewQueue.length) previewQueue = [...projects];
  const available = previewQueue.length > 1
    ? previewQueue.filter(project => project !== current)
    : previewQueue;
  const project = available[Math.floor(Math.random() * available.length)];
  previewQueue.splice(previewQueue.indexOf(project), 1);
  return project;
}

function schedule(delay = 2400) {
  window.clearTimeout(nextCycle);
  if (!visible || paused || reducedMotion.matches || document.hidden) return;
  nextCycle = window.setTimeout(() => {
    if (glimpses >= 2 && (glimpses >= 4 || Math.random() < .35)) {
      showProject(nextProject(), true);
      glimpses = 0;
      schedule(5300);
      return;
    }
    showSkill();
    stepSquare();
    glimpses += 1;
    schedule();
  }, delay);
}

domains.forEach(button => button.addEventListener('click', () => {
  const options = projects.filter(project => project.domains.includes(button.dataset.domain));
  const project = options.find(option => option !== current) ?? options[0];
  showProject(project, !paused && !reducedMotion.matches);
  schedule(5300);
}));

toggle.addEventListener('click', () => {
  paused = !paused;
  toggle.textContent = paused ? '▶' : 'Ⅱ';
  toggle.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  if (paused) {
    window.clearTimeout(reveal);
    if (!field.classList.contains('is-open')) showSkill();
  }
  schedule();
});

function syncMotion() {
  toggle.hidden = reducedMotion.matches;
  if (reducedMotion.matches) showSkill();
  schedule();
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible && !lastSkills.length && !current) showSkill();
  schedule();
}, { threshold: .35 }).observe(section);

field.classList.add('is-animated');
card.setAttribute('aria-hidden', 'true');
reducedMotion.addEventListener('change', syncMotion);
document.addEventListener('visibilitychange', () => schedule());
window.addEventListener('resize', () => {
  sizeLabels();
  const board = measureGrid();
  for (const [square, spot] of cells) {
    const x = parseFloat(square.style.getPropertyValue('--x')) / 100;
    const y = parseFloat(square.style.getPropertyValue('--y')) / 100;
    spot.col = Math.min(board.cols - 4, Math.floor(x * board.cols));
    spot.row = Math.min(board.rows - 3, Math.floor(y * board.rows));
    placeSquare(square, board, spot.col, spot.row);
  }
  if (current && field.classList.contains('is-open')) positionProject(current);
});
syncMotion();
