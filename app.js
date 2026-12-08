const root = document.documentElement;
const nav = document.querySelector('.nav-items');
const links = [...nav.querySelectorAll('a')];
const sections = [...document.querySelectorAll('main section')];
const pill = document.querySelector('.nav-pill');
const languageButton = document.querySelector('#language');
const themeButton = document.querySelector('#theme');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let clickedSection = null;
let activeId = null;
let framePending = false;

function readPreference(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Preferences are optional. */ }
}
root.lang = readPreference('yujel-language', 'en') === 'zh-CN' ? 'zh-CN' : 'en';
root.dataset.theme = readPreference('yujel-theme', 'light') === 'dark' ? 'dark' : 'light';

function updateLabels() {
  languageButton.setAttribute('aria-label', root.lang === 'en' ? '切换为中文' : 'Switch to English');
  themeButton.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  themeButton.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
}
function setActive(id) {
  let selected;
  for (const link of links) {
    const active = link.hash === '#' + id;
    link.classList.toggle('active', active);
    if (active) { link.setAttribute('aria-current', 'location'); selected = link; }
    else link.removeAttribute('aria-current');
  }
  if (selected) {
    pill.style.width = selected.offsetWidth + 'px';
    pill.style.transform = `translateX(${selected.offsetLeft}px)`;
    pill.style.opacity = '1';
    if (activeId !== id && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({ left: selected.offsetLeft - (nav.clientWidth - selected.offsetWidth) / 2,
        behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
  } else pill.style.opacity = '0';
  activeId = id;
}
function update() {
  if (clickedSection) { setActive(clickedSection); return; }
  let current = sections[0];
  for (const section of sections) if (section.getBoundingClientRect().top <= 125) current = section;
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3) current = sections.at(-1);
  setActive(current.id);
}
function queueUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(() => { update(); framePending = false; });
}
function releaseClickSelection() { clickedSection = null; queueUpdate(); }
for (const link of links) {
  link.addEventListener('click', () => { clickedSection = link.hash.slice(1); setActive(clickedSection); });
}
document.querySelector('.brand').addEventListener('click', event => {
  event.preventDefault(); clickedSection = 'about'; setActive('about');
  history.replaceState(null, '', '#top');
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
});
addEventListener('scroll', queueUpdate, { passive: true });
addEventListener('resize', queueUpdate);
addEventListener('wheel', releaseClickSelection, { passive: true });
addEventListener('touchstart', releaseClickSelection, { passive: true });
addEventListener('pointerdown', event => {
  if (!event.target.closest('nav')) releaseClickSelection();
});
addEventListener('keydown', event => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) releaseClickSelection();
});
addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (sections.some(section => section.id === id)) { clickedSection = id; setActive(id); }
});
languageButton.addEventListener('click', () => {
  root.lang = root.lang === 'en' ? 'zh-CN' : 'en';
  savePreference('yujel-language', root.lang); updateLabels(); queueUpdate();
});
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  savePreference('yujel-theme', root.dataset.theme); updateLabels();
});
document.querySelector('#year').textContent = new Date().getFullYear();
if (!reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('in'); observer.unobserve(entry.target);
    }
  }, { threshold: .08 });
  document.querySelectorAll('.sidebar-reveal').forEach((el, i) => {
    el.classList.add('reveal'); el.style.transitionDelay = `${i * 60}ms`; observer.observe(el);
  });
  document.querySelectorAll('main section > .section-head, main section > .entry, main section > p, main section > ul').forEach(el => {
    el.classList.add('reveal'); el.style.transitionDelay = el.matches('.section-head') ? '0ms' : '80ms'; observer.observe(el);
  });
}
updateLabels(); update();
document.fonts.ready.then(queueUpdate);
