(() => {
  'use strict';

  function getDetroitDealClock(timeZone = 'America/Detroit') {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(new Date());

    const values = {};
    parts.forEach((part) => {
      if (part.type !== 'literal') values[part.type] = part.value;
    });

    const weekdays = {
      Sunday: 0,
      Monday: 1,
      Tuesday: 2,
      Wednesday: 3,
      Thursday: 4,
      Friday: 5,
      Saturday: 6
    };

    return {
      day: weekdays[values.weekday],
      minute: Number(values.hour) * 60 + Number(values.minute)
    };
  }

  function parseWeeklyDealRule(rule = '') {
    const match = String(rule).trim().match(
      /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\s+(\d{1,2}):(\d{2})$/i
    );

    if (!match) return null;

    const weekdays = {
      sunday: 0,
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6
    };

    return {
      day: weekdays[match[1].toLowerCase()],
      minute: Number(match[2]) * 60 + Number(match[3])
    };
  }

  function isWeekendDealWindow(data) {
    const campaign = data?.weekend;
    if (campaign?.startsAt && campaign?.endsAt) {
      const now = Date.now();
      return now >= Date.parse(campaign.startsAt) && now < Date.parse(campaign.endsAt);
    }
    const schedule = data?.deal_schedule;
    const start = parseWeeklyDealRule(schedule?.weekendStart);
    const end = parseWeeklyDealRule(schedule?.weekendEnd);

    if (!start || !end || !data?.weekend) return false;

    const now = getDetroitDealClock(
      schedule.timeZone || 'America/Detroit'
    );
    const currentValue = now.day * 1440 + now.minute;
    const startValue = start.day * 1440 + start.minute;
    const endValue = end.day * 1440 + end.minute;

    return startValue > endValue
      ? currentValue >= startValue || currentValue < endValue
      : currentValue >= startValue && currentValue < endValue;
  }

  function getScheduledDealsData(data) {
    if (!isWeekendDealWindow(data)) {
      return { mode: 'weekday', data };
    }

    const weekend = data.weekend || {};
    const overrides = new Map(
      (weekend.deal_overrides || []).map((category) => [
        category.category,
        category
      ])
    );
    const baseDeals = Array.isArray(data.deals) ? data.deals : [];
    const mergedDeals = baseDeals.map((category) =>
      overrides.get(category.category) || category
    );

    overrides.forEach((category, name) => {
      if (!baseDeals.some((base) => base.category === name)) {
        mergedDeals.push(category);
      }
    });

    const { day } = getDetroitDealClock(data.deal_schedule?.timeZone || 'America/Detroit');
    return {
      mode: `weekend-${day}`,
      data: {
        ...data,
        deals: mergedDeals.map(category => ({
          ...category,
          groups: category.groups?.filter(group => !group.days || group.days.includes(day))
        }))
      }
    };
  }

  const list = document.querySelector('#dealList');
  const search = document.querySelector('#dealSearch');
  const categoryNav = document.querySelector('#dealJumpWrap');
  const status = document.querySelector('#dealSearchMeta');
  let categories = [];

  function appendText(parent, tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }

  function renderDeals() {
    const query = search.value.trim().toLowerCase();
    let total = 0;
    list.replaceChildren();
    categoryNav.replaceChildren();

    categories.forEach(({ category, groups, items }, index) => {
      const content = (groups?.length ? groups : [{ items }]).map(group => ({
        title: group.title,
        lines: (group.items || []).filter(line => [category, group.title, line].join(' ').toLowerCase().includes(query))
      })).filter(group => group.lines.length);
      if (!content.length) return;

      const id = 'deal-category-' + index;
      const link = appendText(categoryNav, 'a', category);
      link.href = '#' + id;
      const section = document.createElement('section');
      section.id = id;
      appendText(section, 'h3', category);
      for (const { title, lines } of content) {
        if (title) appendText(section, 'h4', title);
        const entries = document.createElement('ul');
        for (const line of lines) appendText(entries, 'li', line);
        total += lines.length;
        section.append(entries);
      }
      list.append(section);
    });

    categoryNav.hidden = !categoryNav.children.length;
    status.textContent = query ? (total ? total + ' matching offers' : 'No matching offers') : '';
    if (!query && !total) appendText(list, 'p', 'No offers are listed right now.');
  }

  function renderDeliBoard(tiers) {
    const mount = document.querySelector('#deliBoardMount');
    if (!tiers?.length) return;
    const details = document.createElement('details');
    details.className = 'deal-board';
    appendText(details, 'summary', 'Dutch Deli pricing board');
    const grid = document.createElement('div');
    grid.className = 'deal-board__tiers';
    for (const tier of tiers) {
      const section = document.createElement('section');
      appendText(section, 'h3', tier.tier + ' tier');
      appendText(section, 'p', tier.label);
      const rows = document.createElement('dl');
      for (const [weight, price] of tier.prices || []) {
        appendText(rows, 'dt', weight);
        appendText(rows, 'dd', price);
      }
      section.append(rows);
      grid.append(section);
    }
    details.append(grid);
    mount.replaceChildren(details);
  }

  function renderHighlights(highlights) {
    const mount = document.querySelector('#highlightsMount');
    const { layout, items } = highlights || {};
    const highlightsInOrder = [layout?.hero, ...(layout?.mid || []), ...(layout?.scroll || [])]
      .map(id => items?.[id]).filter(Boolean);

    mount.replaceChildren();
    mount.hidden = !highlightsInOrder.length;
    for (const highlight of highlightsInOrder) {
      const card = document.createElement('article');
      const link = document.createElement('a');
      link.href = 'https://shop.greenlabsmi.com';
      if (highlight.image) {
        const image = document.createElement('img');
        image.src = new URL(highlight.image, location.origin + '/').href;
        image.alt = highlight.alt || '';
        image.loading = 'lazy';
        image.width = 640;
        image.height = 360;
        link.append(image);
      }
      appendText(link, 'h3', highlight.title);
      if (highlight.price) appendText(link, 'p', highlight.price);
      if (highlight.details) appendText(link, 'p', highlight.details);
      card.append(link);
      mount.append(card);
    }
  }

  async function start() {
    try {
      const response = await fetch('/deals.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('Deals data unavailable');
      const source = await response.json();
      let activeMode;
      const refresh = () => {
        const { mode, data } = getScheduledDealsData(source);
        if (mode === activeMode) return;
        activeMode = mode;
        categories = data.deals || [];
        renderDeals();
        renderDeliBoard(data.deli_board);
        renderHighlights(data.highlights);
      };
      search.addEventListener('input', renderDeals);
      refresh();
      setInterval(refresh, 30000);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) refresh();
      });
    } catch (error) {
      list.replaceChildren();
      appendText(list, 'p', 'Today’s offers could not load. Please check the online menu or call the store.');
      console.error(error);
    }
  }

  start();
})();
