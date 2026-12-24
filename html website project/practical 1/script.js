const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const cards = $$('.card');
const header = $('header');
const saved = new Set();
const slides = [];
let filter = 'all', current = 0, timer;

// Load a real photo of each place from Wikipedia
async function loadPhoto(card) {
  const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*' +
    '&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=1280&titles=' +
    encodeURIComponent(card.dataset.wiki);
  try {
    const data = await (await fetch(url)).json();
    let src = data.query.pages[0].thumbnail?.source;
    // Backup: search Wikimedia Commons if the article has no main photo
    if (!src) src = await searchPhoto(card.querySelector('h3').textContent + ' ' + card.querySelector('small').textContent);
    if (!src) return;
    card.dataset.img = src;
    card.querySelector('.photo').style.backgroundImage = `url("${src}")`;
    if (['Taj_Mahal', 'Dal_Lake', 'Manali,_Himachal_Pradesh', 'Hawa_Mahal'].includes(card.dataset.wiki)) {
      addSlide(src);
    }
  } catch (error) {
    console.log('Photo could not load:', card.dataset.wiki);
  }
}

// Find a photo on Wikimedia Commons by name
async function searchPhoto(words) {
  const url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*' +
    '&generator=search&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=1280&gsrsearch=' +
    encodeURIComponent(words + ' filetype:bitmap');
  const data = await (await fetch(url)).json();
  return data.query?.pages[0]?.imageinfo?.[0]?.thumburl;
}

// Hero slideshow
function addSlide(src) {
  const index = slides.push(src) - 1;
  const dot = document.createElement('button');
  dot.setAttribute('aria-label', 'Show photo ' + (index + 1));
  dot.addEventListener('click', () => { showSlide(index); startTimer(); });
  $('#dots').appendChild(dot);
  if (index === 0) { showSlide(0); startTimer(); }
}

function showSlide(i) {
  current = i;
  header.style.backgroundImage = `linear-gradient(transparent 30%, #000b), url("${slides[i]}")`;
  $$('#dots button').forEach((d, n) => d.classList.toggle('on', n === i));
}

function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => showSlide((current + 1) % slides.length), 5000);
}

// Filter by state, saved places and search text
function applyFilter() {
  const text = $('#search').value.trim().toLowerCase();
  let visible = 0;
  cards.forEach(card => {
    const stateOk = filter === 'all' || card.dataset.state === filter ||
      (filter === 'saved' && saved.has(card));
    const show = stateOk && card.textContent.toLowerCase().includes(text);
    card.hidden = !show;
    if (show) visible++;
  });
  $('#empty').hidden = visible > 0;
}

$$('.chip').forEach(chip => chip.addEventListener('click', () => {
  $$('.chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  filter = chip.dataset.filter;
  applyFilter();
}));

$('#search').addEventListener('input', applyFilter);

cards.forEach(card => {
  loadPhoto(card);

  const heart = card.querySelector('.heart');
  heart.addEventListener('click', () => {
    saved.has(card) ? saved.delete(card) : saved.add(card);
    heart.classList.toggle('on', saved.has(card));
    heart.setAttribute('aria-pressed', saved.has(card));
    $('#count').textContent = saved.size;
    applyFilter();
  });

  // Clicking anywhere on the card opens the story
  card.addEventListener('click', event => {
    if (event.target.closest('.heart')) return;
    const box = $('#modal');
    const width = Math.min(1050, innerWidth * 0.94);
    const height = Math.min(640, innerHeight * 0.9);
    const x = event.clientX || innerWidth / 2;
    const y = event.clientY || innerHeight / 2;
    box.style.setProperty('--x', x - (innerWidth - width) / 2 + 'px');
    box.style.setProperty('--y', y - (innerHeight - height) / 2 + 'px');
    fillModal(card);
    box.showModal();
  });
});

let openCard;
function fillModal(card) {
  openCard = card;
  const body = card.querySelector('.body').cloneNode(true);
  body.querySelector('.more').remove();
  body.querySelectorAll('.extra').forEach(p => p.hidden = false);
  $('#mbody').replaceChildren(...body.childNodes);
  $('#mbody').scrollTop = 0;
  $('#mphoto').style.backgroundImage = card.dataset.img ? `url("${card.dataset.img}")` : '';
}

// Move to the previous or next visible place
function step(direction) {
  const list = cards.filter(card => !card.hidden);
  const i = list.indexOf(openCard);
  fillModal(list[(i + direction + list.length) % list.length] || openCard);
}
$('#prev').addEventListener('click', () => step(-1));
$('#next').addEventListener('click', () => step(1));

$('#close').addEventListener('click', () => $('#modal').close());

$('#theme').addEventListener('click', () => {
  const dark = document.body.classList.toggle('dark');
  $('#theme').textContent = dark ? 'Light mode' : 'Dark mode';
});
