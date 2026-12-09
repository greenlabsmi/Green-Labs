(() => {
  'use strict';

  const grid = document.getElementById('christmas-grid');
  const feature = document.getElementById('day-feature');
  const media = document.getElementById('feature-media');
  const timer = document.querySelector('.timer');
  const countTitle = document.getElementById('count-title');
  const countSubtitle = document.getElementById('count-subtitle');
  const digits = ['days', 'hours', 'minutes', 'seconds'].map(unit => document.getElementById('cd-' + unit));
  const drawingLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', timeZone: 'America/Detroit'
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const profile = 'https://www.instagram.com/greenlabsmi/';
  const dayDate = day => '2026-12-' + (11 + day);
  let days = Array.from({ length: 12 }, (_, i) => ({ day: i + 1 }));
  let selected = null;

  function create(tag, className, content = '') {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = content;
    return element;
  }

  function safeUrl(value, image = false) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value, location.href);
      if (url.protocol === 'https:' || (url.protocol === 'http:' && (!image || url.origin === location.origin))) {
        return url.href;
      }
    } catch {
      return null;
    }
    return null;
  }

  function configure(data) {
    const revealTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(data.revealTime) ? data.revealTime : '00:00';
    days = days.map(({ day }) => {
      const item = Array.isArray(data.days) ? data.days.find(entry => entry?.day === day) : null;
      const date = dayDate(day);
      // All campaign dates fall in December, when Detroit observes EST (UTC−5).
      const midnight = Date.parse(date + 'T00:00:00-05:00');
      const override = typeof item?.revealAt === 'string' && /(?:Z|[+-]\d{2}:\d{2})$/.test(item.revealAt)
        ? Date.parse(item.revealAt) : NaN;
      return {
        ...item,
        day,
        reveal: Number.isFinite(override) ? Math.max(midnight, override) : Date.parse(date + 'T' + revealTime + ':00-05:00'),
        drawing: Date.parse(date + 'T21:00:00-05:00'),
        available: false
      };
    });
  }

  function renderFeature(item) {
    feature.hidden = false;
    media.replaceChildren();
    media.hidden = true;
    const image = item.available && safeUrl(item.image, true);
    if (image) {
      const art = document.createElement('img');
      art.alt = item.imageAlt || 'Green Labs Christmas Day ' + item.day + ' Instagram artwork';
      art.addEventListener('load', () => {
        if (art.parentNode === media) media.hidden = false;
      }, { once: true });
      art.addEventListener('error', () => art.remove(), { once: true });
      media.append(art);
      art.src = image;
    }
    document.getElementById('feature-kicker').textContent = 'December ' + (11 + item.day);
    document.getElementById('feature-title').textContent = item.available && item.title
      ? item.title : 'Day ' + item.day + (item.available ? '' : ' is still wrapped');
    document.getElementById('feature-description').textContent = item.available
      ? item.description || 'Check Instagram for today’s Christmas update.'
      : 'Come back for this day’s reveal.';
    const post = item.available && safeUrl(item.postUrl);
    const link = document.getElementById('feature-link');
    link.href = post || profile;
    link.textContent = post ? 'View the Instagram post ↗' : 'Visit @greenlabsmi ↗';
  }

  function celebrate(item) {
    if (motion.matches) return;
    const burst = create('span', 'confetti');
    burst.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 12; i += 1) {
      const flake = document.createElement('i');
      const angle = i * Math.PI / 6;
      flake.style.setProperty('--x', Math.cos(angle) * (42 + i * 3) + 'px');
      flake.style.setProperty('--y', Math.sin(angle) * (42 + i * 3) + 'px');
      burst.append(flake);
    }
    item.button.append(burst);
    setTimeout(() => burst.remove(), 650);
  }

  function select(item) {
    const opening = item.available && !item.button.classList.contains('is-open');
    if (selected) {
      selected.button.setAttribute('aria-pressed', 'false');
      selected.button.classList.remove('is-open');
    }
    selected = item;
    item.button.setAttribute('aria-pressed', 'true');
    item.button.classList.toggle('is-open', item.available);
    if (opening) celebrate(item);
    renderFeature(item);
  }

  function renderGrid() {
    for (const item of days) {
      const button = create('button', 'day-tile wrap-' + item.day);
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-controls', 'day-feature');
      const gift = create('span', 'gift');
      gift.setAttribute('aria-hidden', 'true');
      const lid = create('span', 'gift-lid');
      lid.append(create('span', 'gift-bow'));
      gift.append(create('span', 'gift-box'), lid);
      item.status = create('span', 'tile-status', 'Wrapped');
      button.append(create('span', 'tile-date', 'Dec ' + (11 + item.day)), gift, item.status);
      button.addEventListener('click', () => select(item));
      item.button = button;
      grid.append(button);
    }
  }

  function tick() {
    const now = Date.now();
    for (const item of days) {
      const available = now >= item.reveal;
      if (available === item.available) continue;
      item.available = available;
      item.status.textContent = available ? 'Ready to open' : 'Wrapped';
      if (item === selected) select(item);
    }

    const next = days.find(item => item.drawing > now);
    const title = next ? (next.day === 1 ? 'First drawing' : 'Next drawing') : 'That’s a wrap!';
    const subtitle = next ? drawingLabel.format(next.drawing) + ' at 9 PM Eastern' : 'Thanks for celebrating with Green Labs.';
    if (countTitle.textContent !== title) countTitle.textContent = title;
    if (countSubtitle.textContent !== subtitle) countSubtitle.textContent = subtitle;
    timer.hidden = !next;
    if (!next) return;

    const seconds = Math.ceil((next.drawing - now) / 1000);
    const remaining = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
    digits.forEach((element, i) => { element.textContent = String(remaining[i]).padStart(2, '0'); });
  }

  function renderMerchandise(items) {
    if (!Array.isArray(items)) return;
    const container = document.getElementById('christmas-merch');
    const illustrations = new Map([
      ['hoodie', ''], ['beanie', ''], ['accessory', 'GL'], ['mystery', '?']
    ]);

    for (const item of items) {
      if (typeof item?.title !== 'string' || !item.title.trim()) continue;
      const card = document.createElement('figure');
      const art = create('div', 'merch-art');
      const illustration = illustrations.has(item.illustration) ? item.illustration : 'mystery';
      const placeholder = create('span', illustration, illustrations.get(illustration));
      placeholder.setAttribute('aria-hidden', 'true');
      art.append(placeholder);

      const image = safeUrl(item.image, true);
      if (image) {
        const photo = document.createElement('img');
        photo.alt = typeof item.imageAlt === 'string' ? item.imageAlt : item.title;
        photo.loading = 'lazy';
        photo.className = 'merch-photo';
        photo.addEventListener('load', () => {
          placeholder.remove();
          photo.classList.add('is-loaded');
        }, { once: true });
        photo.addEventListener('error', () => photo.remove(), { once: true });
        art.append(photo);
        // The illustration gives the card a stable size while the photo loads.
        photo.src = image;
      }

      const caption = create('figcaption', '', item.title);
      if (typeof item.description === 'string' && item.description.trim()) {
        caption.append(create('p', 'merch-description', item.description));
      }
      card.append(art, caption);
      container.append(card);
    }
    container.closest('section').hidden = !container.childElementCount;
  }

  async function load() {
    let data = {};
    try {
      const response = await fetch('../assets/data/christmas-2026.json', { cache: 'no-store' });
      if (response.ok) data = (await response.json()) || {};
    } catch {
      // The campaign dates and Instagram link work without the optional artwork data.
    }
    configure(data);
    renderGrid();
    renderMerchandise(data.merchandise);
    tick();
    setInterval(tick, 1000);
  }

  load();
})();
