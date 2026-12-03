(() => {
  const groups = [
    { title: 'Included in the proposal', match: /includ|inclusion|proposal covers|what you get/i,
      path: 'M4 5h16v15H4z M7 12l3 3 6-7' },
    { title: 'Space & capacity', match: /space|capacity|layout|floor plan|seating arrangement/i,
      path: 'M3 4h18v16H3z M9 4v7H3 M14 20v-6h7' },
    { title: 'Food & menu', match: /food|menu|catering|beverage|drink|cocktail|wine|culinary/i,
      path: 'M4 3v5a3 3 0 0 0 6 0V3 M7 3v18 M17 21v-7h-3c0-5 1-9 4-11v18' }
  ];
  const pin = 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z';
  function icon(pathData) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'venue-symbol');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', pathData);
    svg.append(path);
    return svg;
  }
  const styles = document.createElement('style');
  styles.textContent = `
    .venue-symbol{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round;flex:none}
    .venue-map-link{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-inline-start:12px;color:inherit;text-underline-offset:4px;letter-spacing:.04em}
    .venue details.venue-topic>summary{display:flex;align-items:center;gap:12px;min-height:56px;font-size:15px;letter-spacing:.035em;text-transform:none}
    .venue-topic-body{padding:0 12px 16px 32px}
    .venue-topic-body h4.venue-source-title{font-size:14px;font-weight:600;line-height:1.5;letter-spacing:.02em;margin:12px 0}
    @media (max-width:500px){.venue-map-link{display:flex;width:fit-content;margin-inline-start:0}.venue-topic-body{padding-inline-start:6px}}
  `;
  document.head.append(styles);
  for (const venue of document.querySelectorAll('.venue')) {
    const place = venue.querySelector('.venue-place');
    const name = venue.querySelector('.splash-caption h2, .venue-top h3')?.textContent.trim();
    if (place && name) {
      const link = document.createElement('a');
      link.className = 'venue-map-link';
      const url = new URL('https://www.google.com/maps/search/');
      url.searchParams.set('api', '1');
      url.searchParams.set('query', [name, place.textContent.trim(), 'Milano, Italia'].filter(Boolean).join(', '));
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.append(icon(pin), 'View on map');
      place.append(' ', link);
    }
    for (const list of venue.querySelectorAll('.details')) {
      const entries = Array.from(list.children).filter(el => el.matches('details') && el.querySelector(':scope > summary'));
      let previous = null;
      for (const group of groups) {
        const matches = entries.filter(entry => entry.parentNode === list && group.match.test(entry.querySelector('summary').textContent));
        if (!matches.length) continue;
        const panel = document.createElement('details');
        panel.className = 'venue-topic';
        panel.open = matches.some(entry => entry.open);
        const heading = document.createElement('summary');
        heading.append(icon(group.path), group.title);
        const body = document.createElement('div');
        body.className = 'venue-topic-body';
        panel.append(heading, body);
        if (previous) previous.after(panel);
        else list.prepend(panel);
        previous = panel;
        for (const entry of matches) {
          const oldHeading = entry.querySelector(':scope > summary');
          if (matches.length > 1 || oldHeading.textContent.trim().toLowerCase() !== group.title.toLowerCase()) {
            const title = document.createElement('h4');
            title.className = 'venue-source-title';
            title.append(...oldHeading.childNodes);
            body.append(title);
          }
          oldHeading.remove();
          body.append(...entry.childNodes);
          entry.remove();
        }
      }
    }
  }
})();
