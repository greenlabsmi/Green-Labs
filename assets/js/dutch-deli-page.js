(() => {
  const DATA_URL = '../assets/data/deli-strains.json';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const normal = value => String(value || '').toLowerCase();
  const state = { tab: 'in-stock', query: '', tier: 'all', origin: 'all' };

  document.addEventListener('DOMContentLoaded', async () => {
    const mount = document.querySelector('[data-deli-grid]');
    if (!mount) return;
    try {
      const response = await fetch(DATA_URL);
      if (!response.ok) throw new Error('Deli data unavailable');
      const data = await response.json();
      const dialog = document.querySelector('#deliDetail');
      const count = document.querySelector('[data-stock-count]');
      const updated = document.querySelector('[data-deli-updated]');
      const tabs = [...document.querySelectorAll('[data-deli-tab]')];
      const search = document.querySelector('[data-deli-search]');
      const tier = document.querySelector('[data-deli-tier]');
      const origin = document.querySelector('[data-deli-origin]');
      const freshCount = data.strains.filter(item => ['in-stock','low-stock'].includes(item.status)).length;
      if (count) count.textContent = freshCount;
      if (updated) updated.textContent = data.updatedAt;

      const card = item => {
        const statusText = item.status === 'in-stock' ? 'In Stock Today' : item.status === 'low-stock' ? 'Low Stock' : item.status === 'coming-soon' ? 'Coming Soon' : 'Hall of Fame';
        const statusClass = item.status === 'in-stock' || item.status === 'low-stock' ? '' : item.status === 'coming-soon' ? ' dd-card__pill--coming' : ' dd-card__pill--archive';
        const image = item.cardImage || item.budImage || item.artImage;
        const tags = [...(item.terpenes || []).slice(0,3), ...(item.awards || []).map(award => '🏆 ' + award)].slice(0,4);
        return '<article class="dd-card">' +
          '<div class="dd-card__media">' + (image ? '<img src="' + esc(image) + '" width="600" height="600" loading="lazy" decoding="async" alt="">' : '') + '<span class="dd-card__pill' + statusClass + '">' + esc(statusText) + '</span></div>' +
          '<div class="dd-card__body"><p class="dd-card__eyebrow">' + esc(item.tier) + ' · ' + esc(item.brand) + '</p><h3>' + esc(item.name) + '</h3>' +
          '<p class="dd-card__type">' + esc([item.type,item.thc].filter(Boolean).join(' · ')) + '</p><p class="dd-card__notes">' + esc(item.aroma || item.description) + '</p>' +
          '<div class="dd-tags">' + tags.map(tag => '<span class="dd-tag">' + esc(tag) + '</span>').join('') + '</div>' +
          '<div class="dd-card__actions"><button class="dd-card__button" type="button" data-detail="' + esc(item.id) + '">Learn more</button>' +
          (['in-stock','low-stock'].includes(item.status) && item.availableOnline ? '<a class="dd-card__button dd-card__button--shop" href="' + esc(data.shopUrl) + '">Shop Now</a>' : '') + '</div></div></article>';
      };

      const render = () => {
        let list = data.strains.filter(item => {
          const inTab = state.tab === 'in-stock' ? ['in-stock','low-stock'].includes(item.status) : item.status === state.tab;
          const matchesQuery = !state.query || [item.name,item.brand,item.type,item.genetics,item.aroma,...(item.terpenes || [])].join(' ').toLowerCase().includes(state.query);
          const matchesTier = state.tier === 'all' || item.tier === state.tier;
          const matchesOrigin = state.origin === 'all' || item.origin === state.origin;
          return inTab && matchesQuery && matchesTier && matchesOrigin;
        });
        mount.innerHTML = list.length ? list.map(card).join('') : '<div class="dd-empty">Nothing matches those filters right now. Try a different tab or reset your search.</div>';
        mount.querySelectorAll('[data-detail]').forEach(button => button.addEventListener('click', () => openDetail(data.strains.find(item => item.id === button.dataset.detail))));
      };

      const openDetail = item => {
        if (!item || !dialog) return;
        const image = item.artImage || item.budImage;
        dialog.innerHTML = '<div class="dd-dialog__body"><div class="dd-dialog__art">' + (image ? '<img src="' + esc(image) + '" alt="' + esc(item.name + (item.artImage ? ' strain artwork' : ' flower')) + '">' : '') + '</div><div class="dd-dialog__copy"><button class="dd-dialog__close" aria-label="Close strain details" type="button">×</button><p class="dd-card__eyebrow">' + esc(item.status.replace('-', ' ')) + ' · ' + esc(item.tier) + '</p><h2 id="deliDetailTitle">' + esc(item.name) + '</h2><p>' + esc(item.description) + '</p><dl><dt>Genetics</dt><dd>' + esc(item.genetics || 'Not provided') + '</dd><dt>Profile</dt><dd>' + esc(item.aroma || 'Not provided') + '</dd><dt>Terpenes</dt><dd>' + esc((item.terpenes || []).join(', ') || 'Not provided') + '</dd><dt>Awards</dt><dd>' + esc((item.awards || []).join(' · ') || '—') + '</dd></dl>' + (['in-stock','low-stock'].includes(item.status) && item.availableOnline ? '<a class="dd-card__button dd-card__button--shop" href="' + esc(data.shopUrl) + '">Shop Now</a>' : ['in-stock','low-stock'].includes(item.status) ? '<p class="dd-card__notes">Ask the Green Labs team about this selection.</p>' : '') + '</div></div>';
        dialog.querySelector('.dd-dialog__close').addEventListener('click', () => dialog.close());
        dialog.setAttribute('aria-labelledby', 'deliDetailTitle');
        dialog.showModal();
      };

      tabs.forEach(button => button.addEventListener('click', () => {
        state.tab = button.dataset.deliTab;
        tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab === button)));
        render();
      }));
      search.addEventListener('input', () => { state.query = normal(search.value); render(); });
      tier.addEventListener('change', () => { state.tier = tier.value; render(); });
      origin.addEventListener('change', () => { state.origin = origin.value; render(); });
      const requestedId = new URLSearchParams(window.location.search).get('strain');
      const requested = data.strains.find(item => item.id === requestedId);
      if (requested) {
        state.tab = requested.status === 'low-stock' ? 'low-stock' : requested.status;
        tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.deliTab === state.tab)));
      }
      render();
      if (requested) {
        mount.querySelector('[data-detail="' + CSS.escape(requested.id) + '"]')?.focus({ preventScroll: true });
        openDetail(requested);
      }
    } catch (error) {
      mount.innerHTML = '<div class="dd-empty">The live Dutch Deli board could not load. Please check the live menu or ask the team what is fresh today.</div>';
      console.error(error);
    }
  });
})();