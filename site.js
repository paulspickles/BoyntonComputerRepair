{
  // Year in footer
  for (const el of document.querySelectorAll('[data-year]')) el.textContent = new Date().getFullYear();

  // Open-now status, using Boynton Beach (Eastern) time. Hours: every day 8 am to 8 pm.
  const OPEN = 8, CLOSE = 20;
  const now = () => {
    const p = new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false}).formatToParts(new Date());
    const get = t => p.find(x => x.type === t).value;
    return {day: get('weekday'), h: (+get('hour')) % 24, m: +get('minute')};
  };
  const paint = () => {
    const t = now();
    const open = t.h >= OPEN && t.h < CLOSE;
    for (const el of document.querySelectorAll('[data-status]')) {
      el.textContent = open ? 'Open now. Closes at 8 pm today.' : (t.h < OPEN ? 'Closed right now. Opens today at 8 am.' : 'Closed right now. Opens tomorrow at 8 am.');
      el.classList.toggle('is-open', open);
    }
    for (const el of document.querySelectorAll('[data-day]')) {
      const today = el.dataset.day === t.day;
      el.classList.toggle('today', today);
      if (today) el.setAttribute('aria-current', 'date'); else el.removeAttribute('aria-current');
    }
  };
  paint();
  const statusTimer = setInterval(paint, 60000);

  // Contact form -> Web3Forms (delivers to the LiquidComputerz inbox)
  const form = document.getElementById('contactForm');
  if (form) {
    const msg = document.getElementById('formMsg');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      msg.className = '';
      if (!form.checkValidity()) {
        const bad = form.querySelector(':invalid');
        msg.className = 'err';
        msg.textContent = bad && bad.type === 'checkbox' ? 'Please tick the box to agree to our policies.' : 'Please fill in your name, phone number and a short message.';
        if (bad) bad.focus();
        return;
      }
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true; msg.textContent = 'Sending your message…';
      try {
        const res = await fetch(form.action, {method: 'POST', headers: {Accept: 'application/json'}, body: new FormData(form)});
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'failed');
        msg.className = 'ok';
        msg.textContent = 'Thank you! Your message was sent. We will get back to you soon.';
        form.reset();
      } catch (err) {
        msg.className = 'err';
        msg.textContent = 'Sorry, the message did not go through. Please call us at 561-866-3035.';
      } finally { btn.disabled = false; }
    });
  }
}
