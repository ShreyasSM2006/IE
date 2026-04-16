/* ============================================================
   NEXUS ARENA — script.js
   ============================================================ */

// ── Page loader ──────────────────────────────────────────────
(function () {
  const loader = document.createElement('div');
  loader.className = 'page-loader';
  document.body.prepend(loader);
  setTimeout(() => loader.remove(), 700);
})();

// ── Navbar scroll state ──────────────────────────────────────
const navbar = document.querySelector('.navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

// ── Active nav link ──────────────────────────────────────────
(function () {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

// ── Hamburger ────────────────────────────────────────────────
const hamburger = document.querySelector('.hamburger');
const mobileNav = document.querySelector('.mobile-nav');
if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
  });
  // close on link click
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
    });
  });
}

// ── Scroll reveal ────────────────────────────────────────────
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

/* ============================================================
   BOOKING SYSTEM
   ============================================================ */
(function () {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  const alertEl   = document.getElementById('bookingAlert');
  const listEl    = document.getElementById('bookingList');
  const countEl   = document.getElementById('bookingCount');
  const clearBtn  = document.getElementById('clearBookings');

  const STORAGE_KEY = 'nexus_bookings';

  function getBookings() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
  }
  function saveBookings(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function showAlert(type, msg) {
    alertEl.className = 'alert ' + type;
    alertEl.innerHTML = (type === 'success' ? '✅ ' : '❌ ') + msg;
    alertEl.style.display = 'flex';
    setTimeout(() => { alertEl.style.display = 'none'; }, 4000);
  }

  function renderBookings() {
    const bookings = getBookings();
    if (countEl) countEl.textContent = bookings.length;

    if (!bookings.length) {
      listEl.innerHTML = `
        <div class="booking-empty">
          <div class="booking-empty-icon">🎮</div>
          <p>No bookings yet. Reserve your slot above!</p>
        </div>`;
      return;
    }

    listEl.innerHTML = bookings.map((b, i) => `
      <div class="booking-item" data-id="${i}">
        <div class="booking-avatar">${b.name.charAt(0).toUpperCase()}</div>
        <div class="booking-details">
          <div class="booking-name">${escHtml(b.name)}</div>
          <div class="booking-meta">
            <span>🕐 ${escHtml(b.slot)}</span>
            ${b.game ? `<span>🎮 ${escHtml(b.game)}</span>` : ''}
            ${b.station ? `<span>🖥️ Station ${escHtml(b.station)}</span>` : ''}
            <span>📅 ${b.date}</span>
          </div>
        </div>
        <span class="booking-badge">Confirmed</span>
        <button class="booking-delete" data-index="${i}" title="Cancel booking" aria-label="Cancel booking for ${escHtml(b.name)}">✕</button>
      </div>
    `).join('');

    listEl.querySelectorAll('.booking-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        const bks = getBookings();
        bks.splice(idx, 1);
        saveBookings(bks);
        renderBookings();
      });
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name    = form.querySelector('#playerName').value.trim();
    const slot    = form.querySelector('#timeSlot').value;
    const game    = form.querySelector('#gameType').value;
    const station = form.querySelector('#station') ? form.querySelector('#station').value : '';

    if (!name) { showAlert('error', 'Please enter your name.'); return; }
    if (!slot)  { showAlert('error', 'Please select a time slot.'); return; }

    const bookings = getBookings();

    // prevent duplicate slot
    if (bookings.some(b => b.slot === slot)) {
      showAlert('error', `Slot "${slot}" is already taken. Choose another.`);
      return;
    }

    const now = new Date();
    bookings.push({
      name, slot, game, station,
      date: now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    });
    saveBookings(bookings);
    renderBookings();
    form.reset();
    showAlert('success', `Slot booked for <strong>${name}</strong>! See you at ${slot}.`);
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Clear all bookings?')) {
        saveBookings([]);
        renderBookings();
      }
    });
  }

  renderBookings();
})();

/* ============================================================
   MEMBERSHIP SYSTEM
   ============================================================ */
(function () {
  const STORAGE_KEY = 'nexus_membership';

  function getMembership() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
    catch { return null; }
  }
  function saveMembership(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function renderMembership() {
    const m = getMembership();
    const banner = document.getElementById('activeMembership');
    const planNameEl = document.getElementById('activePlanName');
    const planDescEl = document.getElementById('activePlanDesc');

    if (banner) {
      if (m) {
        banner.classList.remove('hidden');
        if (planNameEl) planNameEl.textContent = m.plan + ' Member';
        if (planDescEl) planDescEl.textContent = `Active since ${m.date} · Renews ${m.renews}`;
      } else {
        banner.classList.add('hidden');
      }
    }

    // highlight active plan card
    document.querySelectorAll('[data-plan]').forEach(btn => {
      const card = btn.closest('.plan-card');
      if (m && btn.dataset.plan === m.planId) {
        btn.textContent = '✓ Active Plan';
        btn.disabled = true;
        btn.style.opacity = '0.7';
        if (card) card.style.outline = '2px solid var(--clr-green)';
      } else {
        btn.disabled = false;
        btn.style.opacity = '';
        if (card) card.style.outline = '';
      }
    });
  }

  document.querySelectorAll('[data-plan]').forEach(btn => {
    btn.addEventListener('click', () => {
      const planId   = btn.dataset.plan;
      const planName = btn.dataset.planName || planId;
      const price    = btn.dataset.price || '';

      const now = new Date();
      const renewsDate = new Date(now);
      if (planId === 'weekly') renewsDate.setDate(renewsDate.getDate() + 7);
      else if (planId === 'monthly') renewsDate.setMonth(renewsDate.getMonth() + 1);
      else renewsDate.setFullYear(renewsDate.getFullYear() + 1);

      saveMembership({
        planId,
        plan: planName,
        price,
        date: now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        renews: renewsDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      });
      renderMembership();

      // show toast
      showToast(`🎉 ${planName} Plan activated!`);
    });
  });

  // Cancel membership
  const cancelBtn = document.getElementById('cancelMembership');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      if (confirm('Cancel your current membership?')) {
        localStorage.removeItem(STORAGE_KEY);
        renderMembership();
      }
    });
  }

  renderMembership();
})();

/* ============================================================
   PRICING TOGGLE (monthly / yearly)
   ============================================================ */
(function () {
  const toggle = document.getElementById('billingToggle');
  if (!toggle) return;

  toggle.addEventListener('change', () => {
    const yearly = toggle.checked;
    document.querySelectorAll('[data-monthly]').forEach(el => {
      const monthly = parseFloat(el.dataset.monthly);
      const yr = parseFloat(el.dataset.yearly || (monthly * 10).toFixed(0));
      el.textContent = yearly ? yr : monthly;
    });
    document.querySelectorAll('.billing-label').forEach((el, i) => {
      el.classList.toggle('active', yearly ? i === 1 : i === 0);
    });
  });
})();

/* ============================================================
   CONTACT FORM
   ============================================================ */
(function () {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = contactForm.querySelector('#contactName').value.trim();
    const email = contactForm.querySelector('#contactEmail').value.trim();
    const msg = contactForm.querySelector('#contactMessage').value.trim();

    if (!name || !email || !msg) {
      showToast('❌ Please fill in all fields.', 'error');
      return;
    }

    // Store in localStorage as a record
    const key = 'nexus_messages';
    const msgs = JSON.parse(localStorage.getItem(key) || '[]');
    msgs.push({ name, email, msg, date: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(msgs));

    contactForm.reset();
    showToast('✅ Message sent! We\'ll get back to you soon.');
  });
})();

/* ============================================================
   TOAST NOTIFICATION
   ============================================================ */
function showToast(msg, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = `
      position:fixed;bottom:2rem;right:2rem;z-index:9999;
      display:flex;flex-direction:column;gap:0.75rem;
      pointer-events:none;
    `;
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.style.cssText = `
    background:${type === 'error' ? 'rgba(239,68,68,0.12)' : 'rgba(0,255,136,0.1)'};
    border:1px solid ${type === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(0,255,136,0.35)'};
    color:${type === 'error' ? '#f87171' : 'var(--clr-green)'};
    padding:0.85rem 1.25rem;
    border-radius:12px;
    font-family:var(--font-ui);
    font-size:0.9rem;
    font-weight:600;
    backdrop-filter:blur(12px);
    pointer-events:all;
    animation:fadeInUp 0.3s ease;
    max-width:320px;
    box-shadow:0 8px 32px rgba(0,0,0,0.4);
  `;
  toast.innerHTML = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

/* ============================================================
   UTILITY
   ============================================================ */
function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

// Stat counter animation
(function () {
  const stats = document.querySelectorAll('.stat-number[data-target]');
  if (!stats.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const duration = 1800;
      const start = performance.now();
      function step(now) {
        const t = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        const val = target * ease;
        el.textContent = (Number.isInteger(target) ? Math.round(val) : val.toFixed(1)) + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  stats.forEach(el => io.observe(el));
})();