(() => {
  document.addEventListener('DOMContentLoaded', () => {
    const updateStatusStrip = () => document.body.classList.toggle('is-scrolled', window.scrollY > 50);
    updateStatusStrip();
    window.addEventListener('scroll', updateStatusStrip, { passive: true });

    const drawer = document.getElementById('navDrawer');
    const overlay = document.getElementById('menuOverlay');
    const openButtons = [...document.querySelectorAll('[data-open-menu]')];
    const closeButton = drawer?.querySelector('[data-close-menu]');
    if (!drawer || !overlay || !openButtons.length || !closeButton) return;

    const links = [...drawer.querySelectorAll('.drawer__link')];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timers = [];
    let opener;
    let previousOverflow;
    drawer.hidden = false;
    drawer.inert = true;
    drawer.setAttribute('aria-hidden', 'true');
    overlay.hidden = false;

    function setExpanded(expanded) {
      openButtons.forEach(button => {
        button.setAttribute('aria-controls', drawer.id);
        button.setAttribute('aria-expanded', String(expanded));
      });
    }

    function close() {
      if (!opener) return;
      drawer.classList.remove('is-active');
      overlay.classList.remove('is-active');
      timers.splice(0).forEach(timer => clearTimeout(timer));
      links.forEach(link => link.classList.remove('revealed'));
      document.body.style.overflow = previousOverflow;
      setExpanded(false);
      opener.focus();
      drawer.inert = true;
      drawer.setAttribute('aria-hidden', 'true');
      opener = null;
    }

    function open(button) {
      opener = button;
      previousOverflow = document.body.style.overflow;
      drawer.inert = false;
      drawer.removeAttribute('aria-hidden');
      drawer.classList.add('is-active');
      overlay.classList.add('is-active');
      document.body.style.overflow = 'hidden';
      setExpanded(true);
      closeButton.focus();
      links.forEach((link, index) => {
        if (reducedMotion.matches) link.classList.add('revealed');
        else timers.push(setTimeout(() => link.classList.add('revealed'), 140 * (index + 1)));
      });
    }

    setExpanded(false);
    openButtons.forEach(button => button.addEventListener('click', () => opener ? close() : open(button)));
    closeButton.addEventListener('click', close);
    overlay.addEventListener('click', close);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && opener) close();
    });
    drawer.addEventListener('click', event => {
      if (event.target.closest('.drawer__link')) close();
    });
  });

  const mapSelectors = '.smart-map, a[href*="google.com/maps"], a[href*="maps.google"], a[href*="maps.app.goo.gl"], a[href*="goo.gl/maps"]';
  document.querySelectorAll(mapSelectors).forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const address = encodeURIComponent('Green Labs Provisions, 10701 Madison St, Luna Pier, MI 48157');
      const isApple = /iPad|iPhone|iPod|Mac/.test(navigator.userAgent) && !window.MSStream;
      const url = isApple
        ? 'https://maps.apple.com/?daddr=' + address
        : 'https://www.google.com/maps/dir/?api=1&destination=' + address;
      window.open(url, '_blank', 'noopener');
    });
  });
})();
