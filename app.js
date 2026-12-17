(() => {
  document.getElementById('year').textContent = new Date().getFullYear();

  // ── Practice register: choose a matter, see what it covers and who leads it ──
  const MATTERS = {
    corporate: {
      subject: 'Corporate and commercial',
      lead: 'Setting a company up properly, and keeping its agreements sound.',
      body: 'Entity formation, shareholder agreements, NDAs, service contracts and compliance checks, drafted so they hold when they are tested.',
      counsel: 'Lawal E. Temitope', role: 'Legal Advisor, Corporate', cta: 'Discuss a corporate matter',
    },
    property: {
      subject: 'Property and real estate',
      lead: 'Buying, selling or letting property without inheriting someone else’s problem.',
      body: 'Title searches and due diligence, purchase and sale agreements, tenancy disputes, and perfecting titles and filings.',
      counsel: 'Chinedu E. Okafor', role: 'Senior Associate, Property', cta: 'Discuss a property matter',
    },
    family: {
      subject: 'Family',
      lead: 'Difficult family matters, handled with care and without drama.',
      body: 'Prenuptial agreements, separation, custody and maintenance, with mediation and other alternatives to court where they serve you better.',
      counsel: 'Dauda T. Yesuf', role: 'Lead Counsel, Litigation', cta: 'Discuss a family matter',
    },
    criminal: {
      subject: 'Criminal defence',
      lead: 'Protecting your rights from the first hour.',
      body: 'Bail applications, representation at every stage, enforcement of fundamental rights and a defence strategy built on the evidence.',
      counsel: 'Dauda T. Yesuf', role: 'Lead Counsel, Litigation', cta: 'Discuss a criminal matter',
    },
    civil: {
      subject: 'Civil litigation',
      lead: 'Disputes resolved decisively, in or out of court.',
      body: 'Debt recovery, breach of contract and tort claims, from pre-action advice through settlement or judgment.',
      counsel: 'Dauda T. Yesuf', role: 'Lead Counsel, Litigation', cta: 'Discuss a dispute',
    },
    advisory: {
      subject: 'Compliance and advisory',
      lead: 'Staying on the right side of regulators before it costs you.',
      body: 'Policies, regulatory filings, risk reviews, staff training and compliance frameworks for businesses that are growing.',
      counsel: 'Lawal E. Temitope', role: 'Legal Advisor, Corporate', cta: 'Discuss compliance',
    },
  };

  const tabs = [...document.querySelectorAll('.register-list [role="tab"]')];
  const panel = document.getElementById('p-matter');
  const out = {
    lead: document.getElementById('m-lead'), body: document.getElementById('m-body'),
    counsel: document.getElementById('m-counsel'), role: document.getElementById('m-role'), cta: document.getElementById('m-cta'),
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    panel.setAttribute('aria-labelledby', tab.id);
    const m = MATTERS[tab.dataset.key];
    const fill = () => {
      out.lead.textContent = m.lead; out.body.textContent = m.body;
      out.counsel.textContent = m.counsel; out.role.textContent = m.role;
      out.cta.textContent = m.cta; out.cta.dataset.subject = m.subject;
      panel.classList.remove('swap');
    };
    if (reduce) return fill();
    panel.classList.add('swap');
    setTimeout(fill, 180);
  }
  tabs.forEach((t, i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener('click', () => select(t, false));
    t.addEventListener('keydown', (e) => {
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      select(tabs[(i + dir + tabs.length) % tabs.length], true);
    });
  });

  // The register's call to action pre-fills the consultation form
  const subject = document.getElementById('f-subject');
  out.cta.addEventListener('click', () => { subject.value = out.cta.dataset.subject; });

  // ── Entrance: added by script so nothing is hidden if it fails ──
  const parts = [...document.querySelectorAll('.matters h2, .register, .statement, .chambers-text p, .counsel h2, .people li, .approach h2, .principles > div, .consult-intro, .form')];
  parts.forEach((el, i) => { el.classList.add('rise'); el.style.transitionDelay = `${(i % 3) * 80}ms`; });
  let ticking = false;
  const sweep = () => { ticking = false; parts.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add('in'); }); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } }, { passive: true });
  addEventListener('hashchange', sweep);
  requestAnimationFrame(sweep);

  // ── Consultation form: same Google Apps Script endpoint and fields as before ──
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyxamV4HD-KyDbnG4EpczT4AVYAjTCUrh14Fn3cP9hbanCoQCkf0AyizUiA0k1uHvPD/exec';
  const form = document.getElementById('consultationForm');
  const err = document.getElementById('form-error');
  const status = document.getElementById('form-status');
  const btn = document.getElementById('form-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = [
      [form.name, form.name.value.trim().length > 0, 'your name'],
      [form.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim()), 'a valid email'],
      [form.message, form.message.value.trim().length >= 10, 'a short description of the matter'],
    ];
    fields.forEach(([el, ok]) => el.setAttribute('aria-invalid', String(!ok)));
    const missing = fields.filter(([, ok]) => !ok);
    if (missing.length) {
      const words = missing.map((m) => m[2]);
      err.textContent = `Please add ${words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]}.`;
      err.hidden = false;
      missing[0][0].focus();
      return;
    }
    err.hidden = true;
    btn.disabled = true; btn.textContent = 'Sending…'; status.textContent = '';
    try {
      // Apps Script does not return CORS headers, so the response cannot be read (no-cors)
      await fetch(ENDPOINT, {
        method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name.value.trim(), email: form.email.value.trim(), subject: form.subject.value, message: form.message.value.trim() }),
      });
      form.reset();
      status.textContent = 'Sent. A member of chambers will reply within one working day.';
    } catch {
      status.textContent = 'That did not send. Please call or message us on WhatsApp instead.';
    } finally {
      btn.disabled = false; btn.textContent = 'Send for review';
    }
  });
})();
