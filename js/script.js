/* =========================================================
   Quest Portfolio Script
   1. Save data (localStorage)   2. Sound effects (Web Audio)
   3. XP, levels & achievements  4. Mobile menu
   5. Day/night mode             6. HUD + active nav link
   7. Title screen (stars, menu, sprite)
   8. Dialogue box               9. Scroll reveal + skill bars
   10. Quest filter              11. Contact form
   12. Konami code               13. Footer year
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel) => document.querySelector(sel);

  /* ---------- 1. Save data ---------- */
  const SAVE_KEY = 'rpg-save';
  const load = () => {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || { xp: 0, unlocked: [] }; }
    catch (e) { return { xp: 0, unlocked: [] }; }
  };
  const save = (data) => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) {} };
  const state = load();

  /* ---------- 2. Sound effects (generated, no audio files) ---------- */
  let soundOn = false;
  let audioCtx = null;
  const soundBtn = $('#sound-btn');

  const beep = (notes) => {
    if (!soundOn) return;
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    let t = audioCtx.currentTime;
    notes.forEach(([freq, dur]) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur;
    });
  };
  const sfx = {
    move: () => beep([[660, 0.05]]),
    select: () => beep([[523, 0.06], [784, 0.08]]),
    unlock: () => beep([[523, 0.08], [659, 0.08], [784, 0.08], [1047, 0.16]]),
    error: () => beep([[196, 0.12], [147, 0.15]])
  };

  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? '🔊' : '🔇';
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.setAttribute('aria-label', soundOn ? 'Turn sound effects off' : 'Turn sound effects on');
    sfx.select();
  });

  /* ---------- 3. XP, levels & achievements ---------- */
  const XP_PER_LEVEL = 60;
  const ACHIEVEMENTS = [
    { id: 'about',   icon: '👣', name: 'First Steps',   desc: 'Visit the About section' },
    { id: 'lore',    icon: '📖', name: 'Lore Master',   desc: 'Read the whole dialogue' },
    { id: 'skills',  icon: '⚔️', name: 'Skill Check',   desc: 'Open the Skill Tree' },
    { id: 'filter',  icon: '🗺️', name: 'Quest Seeker',  desc: 'Filter the Quest Log' },
    { id: 'theme',   icon: '🌗', name: 'Time Traveler', desc: 'Switch between day and night' },
    { id: 'party',   icon: '🤝', name: 'Party Up',      desc: 'Send a party request' },
    { id: 'konami',  icon: '🕹️', name: '???',           desc: 'A secret. Gamers will know…', secretName: 'Cheat Code' }
  ];

  const toastArea = $('#toast-area');
  const showToast = (icon, label, text) => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    const iconEl = document.createElement('span');
    iconEl.className = 'toast-icon';
    iconEl.textContent = icon;
    const body = document.createElement('div');
    const small = document.createElement('small');
    small.textContent = label;
    body.append(small, document.createTextNode(text));
    toast.append(iconEl, body);
    toastArea.appendChild(toast);
    setTimeout(() => { toast.classList.add('out'); setTimeout(() => toast.remove(), 300); }, 3200);
  };

  const levelOf = (xp) => 1 + Math.floor(xp / XP_PER_LEVEL);

  const renderXP = () => {
    const pct = Math.round(((state.xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100);
    $('#xp-level').textContent = `LV ${levelOf(state.xp)}`;
    $('#xp-fill').style.width = pct + '%';
    $('#xp-bar').setAttribute('aria-valuenow', String(pct));
    $('#trophy-count').textContent = `${state.unlocked.length}/${ACHIEVEMENTS.length}`;
  };

  const renderTrophies = () => {
    const list = $('#trophy-list');
    list.innerHTML = '';
    ACHIEVEMENTS.forEach(a => {
      const done = state.unlocked.includes(a.id);
      const li = document.createElement('li');
      if (done) li.classList.add('unlocked');
      li.innerHTML = '<span class="t-icon"></span><span class="t-name"></span><span class="t-desc"></span>';
      li.querySelector('.t-icon').textContent = a.icon;
      li.querySelector('.t-name').textContent = done && a.secretName ? a.secretName : a.name;
      li.querySelector('.t-desc').textContent = done ? `✓ ${a.desc}` : a.desc;
      list.appendChild(li);
    });
  };

  const unlock = (id) => {
    if (state.unlocked.includes(id)) return;
    const a = ACHIEVEMENTS.find(x => x.id === id);
    const oldLevel = levelOf(state.xp);
    state.unlocked.push(id);
    state.xp += 30;
    save(state);
    renderXP();
    renderTrophies();
    sfx.unlock();
    showToast(a.icon, 'Achievement unlocked · +30 XP', a.secretName || a.name);
    if (levelOf(state.xp) > oldLevel) {
      setTimeout(() => showToast('⭐', 'Level up!', `You reached LV ${levelOf(state.xp)}`), 600);
    }
  };

  renderXP();
  renderTrophies();

  const trophyBtn = $('#trophy-btn');
  const trophyPanel = $('#trophy-panel');
  trophyBtn.addEventListener('click', () => {
    const open = trophyPanel.hidden;
    trophyPanel.hidden = !open;
    trophyBtn.setAttribute('aria-expanded', String(open));
    sfx.move();
  });
  document.addEventListener('click', (e) => {
    if (!trophyPanel.hidden && !trophyPanel.contains(e.target) && !trophyBtn.contains(e.target)) {
      trophyPanel.hidden = true;
      trophyBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- 4. Mobile menu ---------- */
  const menuToggle = $('#menu-toggle');
  const navLinks = $('#nav-links');
  const setMenu = (open) => {
    navLinks.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuToggle.addEventListener('click', () => { setMenu(!navLinks.classList.contains('open')); sfx.move(); });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { setMenu(false); trophyPanel.hidden = true; trophyBtn.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- 5. Day / night mode ---------- */
  const themeBtn = $('#theme-btn');
  const applyTheme = (theme) => {
    if (theme === 'day') root.dataset.theme = 'day';
    else delete root.dataset.theme;
    themeBtn.textContent = theme === 'day' ? '☀️' : '🌙';
    themeBtn.setAttribute('aria-label', theme === 'day' ? 'Switch to night mode' : 'Switch to day mode');
  };
  applyTheme(root.dataset.theme === 'day' ? 'day' : 'night');
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'day' ? 'night' : 'day';
    applyTheme(next);
    try { localStorage.setItem('rpg-theme', next); } catch (e) {}
    sfx.select();
    unlock('theme');
  });

  /* ---------- 6. HUD shadow + active nav link ---------- */
  const sections = [...document.querySelectorAll('main section[id]')];
  const links = document.querySelectorAll('.nav-link');
  const onScroll = () => {
    let current = sections[0].id;
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 140) current = s.id; });
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 2) current = sections[sections.length - 1].id;
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${current}`));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 7. Title screen ---------- */
  // 7a. Twinkling stars
  const starBox = $('#stars');
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('span');
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 60 + '%';
    s.style.animationDelay = (Math.random() * 2.4).toFixed(2) + 's';
    if (Math.random() > 0.8) { s.style.width = '5px'; s.style.height = '5px'; }
    starBox.appendChild(s);
  }

  // 7b. Title menu: arrow keys move the ▶ cursor, Enter selects
  const menuItems = [...document.querySelectorAll('.menu-item')];
  let menuIndex = 0;
  const selectMenu = (i) => {
    menuIndex = (i + menuItems.length) % menuItems.length;
    menuItems.forEach((m, idx) => m.classList.toggle('selected', idx === menuIndex));
  };
  menuItems.forEach((item, i) => {
    item.addEventListener('mouseenter', () => { if (menuIndex !== i) { selectMenu(i); sfx.move(); } });
    item.addEventListener('focus', () => selectMenu(i));
    item.addEventListener('click', () => sfx.select());
  });

  const titleScreen = $('#home');
  document.addEventListener('keydown', (e) => {
    const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);
    const titleVisible = titleScreen.getBoundingClientRect().bottom > window.innerHeight / 2;
    if (typing || !titleVisible) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); selectMenu(menuIndex + 1); sfx.move(); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); selectMenu(menuIndex - 1); sfx.move(); }
    if (e.key === 'Enter' && !document.activeElement.closest('a, button')) { menuItems[menuIndex].click(); }
  });

  // 7c. Pixel-art hero sprite drawn on a 16×22 canvas (scaled up with CSS)
  const SPRITE = [
    '....kkkkkkkk....',
    '...khhhhhhhhk...',
    '..khhhhhhhhhhk..',
    '..khhhhhhhhhhk..',
    '..khhsssssshhk..',
    '..khsssssssshk..',
    '..kssessssessk..',
    '..kssssssssssk..',
    '...kssSSSSssk...',
    '....kkssssk.....',
    '...kjjjwwjjjk...',
    '..kjjjjwwjjjjk..',
    '.kjjjjjwwjjjjjk.',
    '.kjjkjjwwjjkjjk.',
    '.ksjkjjwwjjkjsk.',
    '.kskjjjjjjjjksk.',
    '..kkjjjjjjjjkk..',
    '...kppppppppk...',
    '...kpppkkpppk...',
    '...kpppkkpppk...',
    '...koook.koook..',
    '...kkkkk.kkkkk..'
  ];
  const COLORS = { k: '#1a1c2c', h: '#2a2733', s: '#e0a77a', S: '#c98a5e', e: '#1a1c2c', j: '#333c57', w: '#f4f4f4', p: '#262b44', o: '#5d3a2a' };
  const canvas = $('#hero-sprite');
  const ctx = canvas.getContext('2d');
  SPRITE.forEach((row, y) => [...row].forEach((ch, x) => {
    if (COLORS[ch]) { ctx.fillStyle = COLORS[ch]; ctx.fillRect(x, y, 1, 1); }
  }));

  /* ---------- 8. Dialogue box (typewriter, multiple pages) ---------- */
  const PAGES = [
    "Hi, traveler! I'm Junrie, a third-year BSIT student at Caraga State University. I build the part of the web people actually see and touch.",
    'My main class is Frontend Developer, with Web Designer as my subclass. I turn ideas and layouts into clean, responsive interfaces using HTML, CSS, JavaScript, and lately Vue and Nuxt.',
    "When I'm not coding, I'm gaming or listening to music. Games taught me how much smooth, fun interactions matter, and that's what I bring to every site I build."
  ];
  const dText = $('#dialogue-text');
  const dPage = $('#dialogue-page');
  const dNext = $('#dialogue-next');
  let page = 0;
  let typing = null;

  const typePage = (i) => {
    clearInterval(typing);
    const text = PAGES[i];
    dPage.textContent = `${i + 1}/${PAGES.length}`;
    dNext.textContent = i === PAGES.length - 1 ? 'Restart ↺' : 'Next ▼';
    if (reduceMotion) { dText.textContent = text; return; }
    let n = 0;
    dText.textContent = '';
    typing = setInterval(() => {
      n++;
      dText.textContent = text.slice(0, n);
      if (n % 3 === 0) beep([[880, 0.015]]);
      if (n >= text.length) { clearInterval(typing); typing = null; }
    }, 22);
  };

  dNext.addEventListener('click', () => {
    sfx.select();
    if (typing) {                          // first click skips the typing animation
      clearInterval(typing); typing = null;
      dText.textContent = PAGES[page];
      return;
    }
    page = (page + 1) % PAGES.length;
    typePage(page);
    if (page === PAGES.length - 1) unlock('lore');
  });

  /* ---------- 9. Scroll reveal, skill bars, section achievements ---------- */
  let dialogueStarted = false;
  const fillBars = (el) => el.querySelectorAll('.skill-bar span').forEach(b => { b.style.width = b.dataset.level + '%'; });

  if ('IntersectionObserver' in window) {
    const revealer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('visible');
        fillBars(el);
        if (el.id === 'dialogue' && !dialogueStarted) { dialogueStarted = true; typePage(0); }
        revealer.unobserve(el);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(el => revealer.observe(el));

    const visits = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) unlock(entry.target.id);
      });
    }, { threshold: 0.35 });
    ['about', 'skills'].forEach(id => visits.observe(document.getElementById(id)));
  } else {
    document.querySelectorAll('.reveal').forEach(el => { el.classList.add('visible'); fillBars(el); });
  }

  /* ---------- 10. Quest filter ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const quests = document.querySelectorAll('.quest');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const f = btn.dataset.filter;
      quests.forEach(q => q.classList.toggle('hide', f !== 'all' && !q.dataset.category.split(' ').includes(f)));
      sfx.move();
      if (f !== 'all') unlock('filter');
    });
  });

  /* ---------- 11. Contact form ---------- */
  const form = $('#contact-form');
  const statusMsg = $('#form-status');
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const showError = (input, msg) => {
    const field = input.closest('.field');
    field.classList.toggle('invalid', Boolean(msg));
    field.querySelector('.error').textContent = msg ? `✗ ${msg}` : '';
  };

  const validate = () => {
    const checks = [
      [form.name, form.name.value.trim().length >= 2, 'Every hero needs a name!'],
      [form.email, emailPattern.test(form.email.value.trim()), 'Enter a valid email address.'],
      [form.message, form.message.value.trim().length >= 10, 'Message must be at least 10 characters.']
    ];
    let ok = true;
    checks.forEach(([input, valid, msg]) => { showError(input, valid ? '' : msg); if (!valid) ok = false; });
    return ok;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusMsg.className = 'form-status';
    statusMsg.textContent = '';
    if (!validate()) { sfx.error(); return; }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Sending…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Request failed');
      form.reset();
      statusMsg.textContent = '✓ Party request sent! I\'ll reply soon.';
      statusMsg.classList.add('success');
      unlock('party');
    } catch (err) {
      statusMsg.textContent = '✗ The message could not be sent. Please email me directly.';
      statusMsg.classList.add('fail');
      sfx.error();
    } finally {
      button.disabled = false;
      button.textContent = '▶ Send Request';
    }
  });

  /* ---------- 12. Konami code: ↑ ↑ ↓ ↓ ← → ← → B A ---------- */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiPos = 0;
  document.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konamiPos = key === KONAMI[konamiPos] ? konamiPos + 1 : (key === KONAMI[0] ? 1 : 0);
    if (konamiPos === KONAMI.length) {
      konamiPos = 0;
      document.body.classList.toggle('rainbow');
      unlock('konami');
    }
  });

  /* ---------- 13. Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();
});
