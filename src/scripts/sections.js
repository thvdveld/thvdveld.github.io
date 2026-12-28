// For the articles: the bar that says which section this is, and how far the article is read.
{
  const article = document.querySelector('.article');
  const where = article.querySelector('.where');
  const list = where.querySelector('details');
  const count = where.querySelector('.count');
  const now = where.querySelector('.now');
  const title = now.textContent;
  const links = [...document.querySelectorAll('.where a, .contents a')];
  const headings = [...where.querySelectorAll('a')].map(link => document.getElementById(link.hash.slice(1)));
  let current;

  // Reading time at 200 words per minute. Bytes and code are for looking at, so they do not count.
  const text = article.cloneNode(true);
  for (const part of text.querySelectorAll('.bytes, .code, pre, svg, .hero nav, .dates, .where, .next, .lab')) part.remove();
  for (const part of text.querySelectorAll('#references')) part.closest('section').remove();
  const words = (text.textContent.match(/[\p{L}\d’-]*\p{L}{2}[\p{L}\d’-]*|\b[\p{L}]\b/gu) || []).length;
  const minutes = Math.max(1, Math.round(words / 200));
  const total = article.querySelector('.minutes');
  const left = where.querySelector('.left');
  total.textContent = total.dataset.words.replace('{n}', minutes);

  function update() {
    waiting = false;
    const height = innerHeight;
    // A section begins when its heading passes a third of the screen
    const reached = headings.filter(heading => heading.getBoundingClientRect().top < height / 3).length;
    const { top, bottom } = article.getBoundingClientRect();
    const read = Math.min(1, Math.max(0, -top / (bottom - top - height)));
    where.style.setProperty('--read', read);
    left.textContent = read < 1 ? left.dataset.words.replace('{n}', Math.max(1, Math.round(minutes * (1 - read)))) : '';
    // On a wide screen the bar comes when the introduction, with its own list, is gone
    const shown = article.querySelector('.hero').getBoundingClientRect().bottom < 0;
    where.classList.toggle('shown', shown);
    if (!shown && getComputedStyle(where).position === 'fixed') list.open = false;
    if (reached === current) return;
    current = reached;
    count.textContent = reached ? `${reached}/${headings.length}` : '';
    now.textContent = reached ? headings[reached - 1].textContent : title;
    for (const link of links) {
      if (reached && link.hash === `#${headings[reached - 1].id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }

  let waiting = false;
  const later = () => { if (!waiting) { waiting = true; requestAnimationFrame(update); } };
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);
  update();

  // The list closes with a choice, with Escape, with a click elsewhere, or when the focus leaves it
  document.addEventListener('click', e => { if (!list.contains(e.target) || e.target.closest('a')) list.open = false; });
  list.addEventListener('focusout', e => { if (e.relatedTarget && !list.contains(e.relatedTarget)) list.open = false; });
  list.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !list.open) return;
    list.open = false;
    list.querySelector('summary').focus();
  });
}
