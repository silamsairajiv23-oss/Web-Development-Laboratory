const form = document.querySelector('#form');
const dialog = document.querySelector('#done');

// Update the ticket and progress bar while the user types
function update() {
  const name = form.elements.name.value.trim();
  const category = form.elements.category.value;
  document.querySelector('#tName').textContent = name || 'Your name';
  document.querySelector('#tEvent').textContent = category || 'Choose an event';

  const fields = ['name', 'email', 'phone', 'dob'].map(id => document.getElementById(id));
  let filled = fields.filter(field => field.value && field.checkValidity()).length;
  if (category) filled++;
  if (document.querySelector('#terms').checked) filled++;
  document.querySelector('#progress').style.width = (filled / 6) * 100 + '%';
}

form.addEventListener('input', update);

// Wait for the form to clear before updating the ticket
form.addEventListener('reset', () => setTimeout(update));

// Runs only when all the HTML validation passes
form.addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('#message').textContent =
    `Thank you, ${form.elements.name.value.trim()}. Your place in ${form.elements.category.value} is noted for TechFest 2027.`;
  dialog.showModal();
});

document.querySelector('#ok').addEventListener('click', () => {
  dialog.close();
  form.reset();
});

const $ = selector => document.querySelector(selector);
const info = $('#info');
let selected;

// Load event photos; the first one also becomes the banner
document.querySelectorAll('.card').forEach(async (card, index) => {
  card.addEventListener('click', () => openEvent(card));
  card.addEventListener('keydown', e => { if (e.key === 'Enter') openEvent(card); });
  try {
    const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*' +
      '&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=1280&titles=' + card.dataset.wiki;
    const data = await (await fetch(url)).json();
    const src = data.query.pages[0].thumbnail?.source;
    if (!src) return;
    card.dataset.img = src;
    card.querySelector('.photo').style.backgroundImage = `url("${src}")`;
    if (index === 2) $('header').style.backgroundImage = `linear-gradient(#140f3ccc, #4b2fbf99), url("${src}")`;
  } catch (error) {
    console.log('Photo could not load');
  }
});

function openEvent(card) {
  selected = card.dataset.event;
  $('#ititle').textContent = selected;
  $('#itext').textContent = card.querySelector('.extra').textContent;
  $('#iphoto').style.backgroundImage = card.dataset.img ? `url("${card.dataset.img}")` : '';
  info.showModal();
}

$('#iclose').addEventListener('click', () => info.close());

// Select the event in the form and go to it
$('#choose').addEventListener('click', () => {
  info.close();
  form.querySelector(`input[value="${selected}"]`).checked = true;
  update();
  $('#register').scrollIntoView();
});

$('#theme').addEventListener('click', () => {
  const dark = document.body.classList.toggle('dark');
  $('#theme').textContent = dark ? 'Light mode' : 'Dark mode';
});

// Countdown to the event date
function countdown() {
  const left = Math.max(0, new Date('2027-02-20T10:00:00') - new Date());
  const parts = {
    Days: Math.floor(left / 86400000),
    Hours: Math.floor(left / 3600000) % 24,
    Minutes: Math.floor(left / 60000) % 60,
    Seconds: Math.floor(left / 1000) % 60
  };
  $('#count').innerHTML = Object.entries(parts)
    .map(([label, value]) => `<div><strong>${value}</strong>${label}</div>`).join('');
}
countdown();
setInterval(countdown, 1000);
