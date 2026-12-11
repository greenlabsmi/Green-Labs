(() => {
  'use strict';

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const select = (query, root = document) => root.querySelector(query);

  function stored(key, value) {
    try {
      if (value !== undefined) sessionStorage.setItem(key, value);
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  async function loadJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Could not load ' + url);
    return response.json();
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function prepareAgeGate() {
    if (stored('gl_age_verified')) return;
    const dialog = select('#ageGate');
    dialog.addEventListener('cancel', event => event.preventDefault());
    select('#btnAgePass').addEventListener('click', () => {
      stored('gl_age_verified', 'true');
      dialog.close();
      select('#main').focus({ preventScroll: true });
    });
    dialog.showModal();
  }

  function prepareMenu() {
    const header = select('.home-header');
    const toggle = select('.menu-toggle');
    const nav = select('#home-navigation');
    const wide = matchMedia('(min-width: 760px)');
    const setOpen = open => {
      nav.hidden = !wide.matches && !open;
      toggle.hidden = wide.matches;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    header.classList.add('has-menu');
    setOpen(false);
    wide.addEventListener('change', () => setOpen(false));
    toggle.addEventListener('click', () => {
      const opening = nav.hidden;
      setOpen(opening);
      if (opening) select('a', nav).focus();
    });
    header.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
      setOpen(false);
      toggle.focus();
    });
    header.addEventListener('focusout', event => {
      if (!header.contains(event.relatedTarget)) setOpen(false);
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('pointerdown', event => {
      if (!header.contains(event.target)) setOpen(false);
    });
  }

  const active = (item, now) => item.enabled !== false
    && (!item.startsAt || Date.parse(item.startsAt) <= now)
    && (!item.endsAt || now < Date.parse(item.endsAt));

  function prepareCampaigns(config) {
    const { destinations, sections, announcements, heroSlides, featured } = config;
    const destination = item => item.href || destinations[item.destination];
    const announcement = select('[data-announcement]');
    const announcementContent = select('[data-announcement-content]');
    const dismiss = select('[data-dismiss-announcement]');
    const featuredMount = select('[data-featured]');
    const defaultFeature = featuredMount.firstElementChild;
    const hero = select('.hero-carousel');
    const heroLink = select('.hero-art');
    const source = select('source', heroLink);
    const image = select('img', heroLink);
    const controls = select('[data-hero-controls]');
    const pause = select('[data-hero-toggle]');
    const counter = select('[data-slide-count]');
    const fallbackSlide = { image: image.getAttribute('src'), alt: image.alt, destination: 'deli' };
    const dismissed = new Set();
    let currentAnnouncement;
    let slides = [];
    let index = 0;
    let rotation;
    let paused = motion.matches;
    let pointerOver = false;

    for (const link of document.querySelectorAll('[data-destination]')) {
      const url = destinations[link.dataset.destination];
      if (url) link.href = url;
    }
    for (const [id, visible] of Object.entries(sections)) {
      if (visible !== false) continue;
      const section = document.getElementById(id);
      if (section) section.hidden = true;
      for (const link of document.querySelectorAll('[data-section-link="' + CSS.escape(id) + '"]')) {
        link.hidden = true;
      }
    }

    function renderAnnouncement() {
      currentAnnouncement = announcements.find(item =>
        active(item, Date.now()) && !dismissed.has(item.id) && !stored('gl_announcement_' + item.id));
      const url = currentAnnouncement && destination(currentAnnouncement);
      announcement.classList.toggle('announcement--empty', !currentAnnouncement);
      if (!currentAnnouncement) {
        announcementContent.replaceChildren();
        dismiss.hidden = true;
        return;
      }
      const label = element(url ? 'a' : 'span', '', currentAnnouncement.text);
      if (url) {
        label.href = url;
        label.dataset.track = 'announcement';
      }
      announcementContent.replaceChildren(label);
      dismiss.hidden = false;
    }

    dismiss.addEventListener('click', () => {
      if (!currentAnnouncement) return;
      dismissed.add(currentAnnouncement.id);
      stored('gl_announcement_' + currentAnnouncement.id, '1');
      renderAnnouncement();
      (select('a', announcementContent) || select('.home-header .gl-brand')).focus();
    });

    function renderSlide(manual = false) {
      const slide = slides[index];
      heroLink.href = destination(slide);
      source.srcset = slide.mobileImage || slide.image;
      image.src = slide.image;
      image.alt = slide.alt;
      counter.setAttribute('aria-live', manual ? 'polite' : 'off');
      counter.textContent = (index + 1) + ' / ' + slides.length;
      controls.hidden = slides.length < 2;
      hero.classList.toggle('hero-carousel--single', slides.length < 2);
      pause.textContent = paused ? 'Play' : 'Pause';
      pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    }

    function scheduleRotation() {
      clearTimeout(rotation);
      if (paused || pointerOver || hero.contains(document.activeElement)
          || document.hidden || select('#ageGate').open || slides.length < 2) return;
      rotation = setTimeout(() => changeSlide(1), 10500);
    }

    function changeSlide(direction, manual = false) {
      index = (index + direction + slides.length) % slides.length;
      if (manual) paused = true;
      renderSlide(manual);
      scheduleRotation();
    }

    select('[data-hero-prev]').addEventListener('click', () => changeSlide(-1, true));
    select('[data-hero-next]').addEventListener('click', () => changeSlide(1, true));
    pause.addEventListener('click', () => {
      paused = !paused;
      renderSlide();
      scheduleRotation();
    });
    hero.addEventListener('mouseenter', () => { pointerOver = true; scheduleRotation(); });
    hero.addEventListener('mouseleave', () => { pointerOver = false; scheduleRotation(); });
    hero.addEventListener('focusin', scheduleRotation);
    hero.addEventListener('focusout', () => setTimeout(scheduleRotation, 0));
    select('#ageGate').addEventListener('close', scheduleRotation);
    document.addEventListener('visibilitychange', scheduleRotation);
    motion.addEventListener('change', () => {
      if (motion.matches) paused = true;
      renderSlide();
      scheduleRotation();
    });

    function renderCampaigns() {
      const now = Date.now();
      const previous = slides[index];
      slides = heroSlides.filter(item => active(item, now) && destination(item)).slice(0, 4);
      if (!slides.length) slides = [fallbackSlide];
      index = Math.max(0, slides.indexOf(previous));
      renderSlide();
      scheduleRotation();
      renderAnnouncement();

      const cards = featured.filter(item => active(item, now) && destination(item)).map(item => {
        const article = element('article', 'feature');
        if (item.label) article.append(element('p', 'gl-eyebrow', item.label));
        const link = element('a', 'gl-text-link', item.linkText);
        link.href = destination(item);
        link.dataset.track = 'campaign';
        const actions = element('div', 'gl-actions');
        actions.append(link);
        if (item.secondaryLink?.href) {
          const secondary = element('a', 'gl-text-link', item.secondaryLink.text);
          secondary.href = item.secondaryLink.href;
          secondary.dataset.track = 'campaign';
          actions.append(secondary);
        }
        article.append(element('h3', '', item.title), element('p', '', item.text), actions);
        return article;
      });
      featuredMount.replaceChildren(...(cards.length ? cards : [defaultFeature]));

      const nextBoundary = Math.min(...[...announcements, ...heroSlides, ...featured]
        .flatMap(item => [Date.parse(item.startsAt), Date.parse(item.endsAt)])
        .filter(timestamp => timestamp > now));
      if (Number.isFinite(nextBoundary)) {
        setTimeout(renderCampaigns, Math.min(nextBoundary - now, 2147483647));
      }
    }

    renderCampaigns();
  }

  function prepareDeli(data) {
    const track = select('#deli-strains');
    const controls = select('[data-deli-controls]');
    const previous = select('[data-deli-prev]');
    const next = select('[data-deli-next]');
    const statusLabels = { 'in-stock': 'In stock', 'low-stock': 'Low stock', 'coming-soon': 'Coming soon', archive: 'Hall of Fame' };
    // The existing board stores its relative assets as paths from /dutch-deli/.
    const deliUrl = new URL('/dutch-deli/', location.origin);
    const strains = [...data.strains].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    for (const strain of strains) {
      const item = element('li');
      const link = element('a', 'strain-link');
      const url = new URL(deliUrl);
      url.searchParams.set('strain', strain.id);
      link.href = url.href;
      link.dataset.track = 'education';

      const imagePath = strain.cardImage || strain.budImage || strain.artImage;
      if (imagePath) {
        const image = element('img');
        image.src = new URL(imagePath, deliUrl).href;
        image.width = 400;
        image.height = 300;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('error', () => {
          if (!strain.artImage || image.src === new URL(strain.artImage, deliUrl).href) {
            image.remove();
            return;
          }
          image.src = new URL(strain.artImage, deliUrl).href;
        });
        link.append(image);
      }
      const body = element('div', 'strain-body');
      const status = statusLabels[strain.status];
      if (status) body.append(element('p', 'strain-status', status));
      body.append(element('h3', '', strain.name), element('p', 'strain-brand', strain.brand),
        element('p', 'strain-detail', 'Strain details'));
      link.append(body);
      item.append(link);
      track.append(item);
    }

    if (!track.children.length) return;
    if (data.updatedAt) select('[data-deli-updated]').textContent = 'Board updated ' + data.updatedAt;
    track.hidden = false;
    controls.hidden = false;

    const updateControls = () => {
      previous.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    const scroll = direction => {
      const cards = track.children;
      const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
      track.scrollBy({ left: direction * step, behavior: motion.matches ? 'instant' : 'smooth' });
    };
    previous.addEventListener('click', () => scroll(-1));
    next.addEventListener('click', () => scroll(1));
    track.addEventListener('scroll', updateControls, { passive: true });
    new ResizeObserver(updateControls).observe(track);
    updateControls();
  }

  prepareAgeGate();
  prepareMenu();
  loadJson('/assets/data/homepage.json').then(prepareCampaigns).catch(console.error);
  loadJson('/assets/data/deli-strains.json').then(prepareDeli).catch(console.error);
})();
