(() => {
  const bar = document.querySelector('.topbar');
  const nav = bar?.querySelector('nav');
  for (const file of ['galleries.js', 'venues.js', 'investment.js']) {
    const script = document.createElement('script');
    script.src = './' + file;
    document.body.append(script);
  }

  const heading = document.querySelector('.investment-heading h2');
  if (heading) heading.textContent = 'Your evening, in figures';
  const columns = document.querySelector('.ledger-head')?.children;
  if (columns && document.querySelector('.fee-note')) {
    const feeIndex = Array.from(columns).findIndex(cell => /agency fee/i.test(cell.textContent));
    const rows = Array.from(document.querySelectorAll('.ledger-row'));
    if (feeIndex >= 0 && rows.every(row => row.children.length === columns.length)) {
      for (const row of rows) row.children[feeIndex].remove();
      columns[feeIndex].remove();
      document.querySelector('.investment')?.classList.add('four-columns');
    }
  }
  if (!nav) return;

  // Anchor the menu to the viewport even where the cover clips its children.
  document.body.prepend(bar);
  const about = document.createElement('a');
  about.href = 'https://gda-eventstudio.it/en/about';
  about.target = '_blank';
  about.rel = 'noopener';
  about.textContent = 'About GDA';
  nav.append(about);
  document.querySelectorAll('.photo-credit').forEach(credit => credit.remove());
})();
