const year = document.querySelector('[data-year]');
if (year) year.textContent = new Date().getFullYear();

const menu = document.querySelector('.menu');
const nav = document.querySelector('#site-nav');
function closeMenu() {
  nav?.classList.remove('open');
  menu?.setAttribute('aria-expanded', 'false');
  menu?.setAttribute('aria-label', 'Open menu');
  if (menu) menu.innerHTML = 'Menu <span aria-hidden="true">+</span>';
}
menu?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.innerHTML = open ? 'Close <span aria-hidden="true">−</span>' : 'Menu <span aria-hidden="true">+</span>';
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) { closeMenu(); menu.focus(); }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) closeMenu();
});
matchMedia('(min-width: 981px)').addEventListener('change', closeMenu);

const filter = document.querySelector('#gear-filter');
filter?.addEventListener('input', () => {
  const query = filter.value.trim().toLowerCase();
  let count = 0;
  document.querySelectorAll('.products').forEach(grid => {
    let visible = 0;
    grid.querySelectorAll('.product-card').forEach(card => {
      const matches = card.textContent.toLowerCase().includes(query);
      card.hidden = !matches;
      if (matches) visible++;
    });
    count += visible;
    grid.closest('.section').hidden = visible === 0;
  });
  document.querySelector('#gear-filter-status').textContent = query
    ? (count ? `${count} matching products` : 'No matching products. Try another name or browse the category links above.') : '';
});

// Mark the current destination for keyboard and screen-reader navigation.
const currentPage = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.site-header nav a').forEach(link => {
  if (link.getAttribute('href') === currentPage) link.setAttribute('aria-current', 'page');
});

// Homepage gear filter. Without JavaScript the pills are ordinary links to each category.
const gearGrid = document.querySelector('.gear-grid');
document.querySelector('.pills')?.addEventListener('click', event => {
  const pill = event.target.closest('[data-filter]');
  if (!pill || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  const { filter: cat, label } = pill.dataset, all = cat === 'all';
  document.querySelectorAll('.pills a').forEach(a => a === pill ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  all ? gearGrid.removeAttribute('data-show') : gearGrid.setAttribute('data-show', cat);
  const shown = [...gearGrid.children].filter(item => { item.hidden = !all && item.dataset.cat !== cat; return !item.hidden; }).length;
  const more = document.querySelector('#gear-more');
  more.dataset.all ||= more.textContent;
  more.textContent = all ? more.dataset.all : `Compare ${label}`;
  more.href = pill.getAttribute('href');
  document.querySelector('#gear-status').textContent = all ? 'Showing a selection of gear' : `Showing ${shown} ${label}`;
});

// Homepage showcase: swipe, arrows or dots. Without JavaScript it is a sideways-scrolling list.
const track = document.querySelector('.show-track');
if (track) {
  const slides = [...track.children], controls = document.querySelector('.show-nav'), dots = controls.querySelector('.show-dots');
  let current = 0;
  const go = i => track.scrollTo({ left: slides[(i + slides.length) % slides.length].offsetLeft, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  slides.forEach((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show ${slide.querySelector('h2').textContent}`);
    dot.addEventListener('click', () => go(i));
    dots.append(dot);
  });
  const mark = () => {
    current = Math.round(track.scrollLeft / track.clientWidth);
    [...dots.children].forEach((dot, i) => i === current ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current'));
    slides.forEach((slide, i) => { slide.inert = i !== current; });
  };
  controls.addEventListener('click', event => { const button = event.target.closest('[data-step]'); if (button) go(current + Number(button.dataset.step)); });
  track.addEventListener('keydown', event => { if (event.target === track && /^Arrow(Left|Right)$/.test(event.key)) { event.preventDefault(); go(current + (event.key === 'ArrowRight' ? 1 : -1)); } });
  track.addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  controls.hidden = false;
  mark();
}
