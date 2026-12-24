const $ = s => document.querySelector(s);
const cards = [...document.querySelectorAll('.card')];
const info = $('#info');
let slide = 0, open = 0, timer;

const nameOf = card => card.querySelector('h3').textContent;
const photoOf = card => card.querySelector('.photo').style.backgroundImage;

// Full screen banner slideshow
cards.forEach((card, i) => {
  const layer = document.createElement('div');
  layer.className = 'slide';
  layer.style.backgroundImage = photoOf(card);
  $('#slides').appendChild(layer);

  const bar = document.createElement('button');
  bar.setAttribute('aria-label', 'Show ' + nameOf(card));
  bar.addEventListener('click', () => { showSlide(i); startTimer(); });
  $('#bars').appendChild(bar);

  card.addEventListener('click', () => openCourse(i));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); openCourse(i); }
  });
});

function showSlide(i) {
  slide = i;
  document.querySelectorAll('.slide').forEach((s, n) => s.classList.toggle('on', n === i));
  document.querySelectorAll('#bars button').forEach((b, n) => b.classList.toggle('on', n === i));
  $('#title').textContent = nameOf(cards[i]);
  $('#intro').textContent = cards[i].querySelector('p').textContent;
}

function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => showSlide((slide + 1) % cards.length), 6000);
}

// Full screen course details
function openCourse(i) {
  open = (i + cards.length) % cards.length;
  const card = cards[open];
  $('#ititle').textContent = nameOf(card);
  $('#itext').textContent = card.querySelector('p').textContent;
  $('#months').textContent = card.dataset.months;
  $('#projects').textContent = card.dataset.projects;
  $('#level').textContent = card.dataset.level;
  $('#iphoto').style.backgroundImage = photoOf(card);
  if (!info.open) info.showModal();
}

$('#explore').addEventListener('click', () => openCourse(slide));
$('#prev').addEventListener('click', () => openCourse(open - 1));
$('#next').addEventListener('click', () => openCourse(open + 1));
$('#close').addEventListener('click', () => info.close());

showSlide(0);
startTimer();

