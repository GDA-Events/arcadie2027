(() => {
  const section = document.querySelector('.investment');
  if (!section) return;
  const rows = [...section.querySelectorAll('.ledger-row')];
  const venues = [...document.querySelectorAll('.venue')];
  const normalise = text => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const money = new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR'});
  function amount(text) {
    const matches = text.match(/(?:€|EUR)\s*\d+(?:[.,\s]\d{3})*(?:[.,]\d{2})?/gi) || [];
    if (matches.length !== 1 || /\b(from|starting|net|excluding|plus)\b|\+|[–—]|\d\s*-\s*\d/i.test(text)) return null;
    if (/\d/.test(text.replace(matches[0], ''))) return null;
    const value = matches[0].replace(/€|EUR|\s/gi, '').replace(/[.,](?=\d{3}(?:[.,]|$))/g, '').replace(',', '.');
    return Number(value);
  }
  for (const row of rows) {
    const title = row.querySelector('h3')?.cloneNode(true);
    title?.querySelectorAll('small').forEach(el => el.remove());
    const name = title?.textContent.trim();
    const venue = name && venues.find(v => {
      const match = normalise(v.querySelector('.splash-caption h2, .venue-top h3')?.textContent || '');
      return match && normalise(name).includes(match);
    });
    const base = amount(row.querySelector(':scope > strong')?.textContent || '');
    const lines = venue ? [...venue.querySelectorAll('.quote-stack > div, li, p')] : [];
    const rates = new Set(lines.filter(el => {
      const line = el.textContent;
      return /(?:additional|extra) seated|additional dinner guest/i.test(line)
        && /per (?:additional |extra |seated )*(?:guest|person|seat)|each|\/\s*(?:guest|person|seat)|per head/i.test(line)
        && !/standing|minimum|maximum|up to|tier|flat fee|per table/i.test(line);
    })
      .map(el => amount(el.textContent)).filter(n => n !== null));
    const rate = rates.size === 1 ? [...rates][0] : null;
    const form = document.createElement('fieldset');
    form.className = 'seat-simulator';
    form.innerHTML = '<legend>Seated guest simulation</legend><label>Additional seated<select><option value="0">No additional guests</option></select></label><label class="base">Base event total (€)<input type="number" min="0" step="0.01" inputmode="decimal"></label><label class="rate">Estimated cost per additional guest (€)<input type="number" min="0" step="0.01" inputmode="decimal"></label><div class="seat-result"><small>Estimated event total</small><output aria-live="polite"></output></div><p>Subject to seated capacity and venue confirmation.</p>';
    const select = form.querySelector('select');
    for (const count of [5,10,15,20]) select.add(new Option('+' + count + ' guests', count));
    const [baseInput, rateInput] = form.querySelectorAll('input');
    if (base !== null) {
      baseInput.value = base;
      baseInput.parentElement.hidden = true;
    }
    if (rate !== null) rateInput.value = rate;
    function update() {
      const seats = Number(select.value);
      rateInput.parentElement.hidden = seats === 0;
      const valid = input => input.value !== '' && input.validity.valid && Number.isFinite(input.valueAsNumber);
      const output = form.querySelector('output');
      if (!valid(baseInput)) output.textContent = 'Enter the base total shown in the proposal.';
      else if (seats && !valid(rateInput)) output.textContent = 'Enter a per-guest estimate to calculate the total.';
      else {
        const cents = Math.round(baseInput.valueAsNumber * 100) + seats * Math.round((rateInput.valueAsNumber || 0) * 100);
        output.textContent = money.format(cents / 100);
      }
    }
    form.addEventListener('input', update);
    select.addEventListener('change', update);
    row.after(form);
    update();
  }
})();
