/* ================================================================
   KLINT VILLARIN — SCRIPT.JS  (v2)
   Elegant bg · Dark/Light Mode · Futuristic Cursor
   Timeline Dot Toggle · Video Upload · Responsive Chat
   ================================================================ */

/* ─── CANVAS: ELEGANT BACKGROUND ────────────────────────── */
(function initCanvas() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* Soft floating orbs for elegant, minimal look */
  const orbs = Array.from({ length: 5 }, (_, i) => ({
    x:     (canvas.width  / 5) * i + canvas.width  / 10,
    y:     (canvas.height / 3) * (i % 3) + canvas.height / 6,
    r:     Math.random() * 200 + 120,
    vx:    (Math.random() - .5) * .25,
    vy:    (Math.random() - .5) * .25,
    hue:   i % 2 === 0 ? 190 : 330,   /* cyan or pink */
    alpha: Math.random() * .08 + .04,
  }));

  /* Subtle grid */
  function drawGrid() {
    const step = 70;
    ctx.save();
    ctx.strokeStyle = isDark() ? 'rgba(0,229,255,0.022)' : 'rgba(0,100,140,0.07)';
    ctx.lineWidth   = 1;
    ctx.beginPath();
    for (let x = 0; x < canvas.width;  x += step) { ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); }
    for (let y = 0; y < canvas.height; y += step) { ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); }
    ctx.stroke();
    ctx.restore();
  }

  function isDark() {
    return document.documentElement.getAttribute('data-theme') !== 'light';
  }

  function getBase() {
    return isDark() ? '6,16,26' : '240,246,250';
  }

  function animate() {
    requestAnimationFrame(animate);
    const base = getBase();
    ctx.fillStyle = `rgba(${base},.88)`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid();

    orbs.forEach(o => {
      o.x += o.vx;
      o.y += o.vy;
      /* bounce */
      if (o.x < -o.r) o.x = canvas.width + o.r;
      if (o.x > canvas.width  + o.r) o.x = -o.r;
      if (o.y < -o.r) o.y = canvas.height + o.r;
      if (o.y > canvas.height + o.r) o.y = -o.r;

      const alpha = isDark() ? o.alpha : o.alpha * .6;
      const grd = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      grd.addColorStop(0, `hsla(${o.hue},100%,62%,${alpha})`);
      grd.addColorStop(1, `hsla(${o.hue},100%,62%,0)`);
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();
    });
  }

  animate();
})();

/* ─── LOADER ─────────────────────────────────────────────── */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (!loader) return;
  setTimeout(() => {
    loader.style.transition = 'opacity .6s ease';
    loader.style.opacity    = '0';
    setTimeout(() => {
      loader.style.display = 'none';

      /* ── WELCOME SCREEN — plays right after loader hides ── */
      const ws      = document.getElementById('welcomeScreen');
      const statusEl = ws ? ws.querySelector('.wl-status') : null;
      if (!ws) return;

      ws.classList.add('wl-show');

      /* Cycle status text while bar fills */
      const msgs = ['INITIALIZING...', 'LOADING ASSETS...', 'RENDERING UI...', 'READY.'];
      let mi = 0;
      const ticker = setInterval(() => {
        mi++;
        if (statusEl && msgs[mi]) statusEl.textContent = msgs[mi];
        if (mi >= msgs.length - 1) clearInterval(ticker);
      }, 480);

      /* Dismiss after bar animation completes (~2.7s total) */
      setTimeout(() => {
        ws.classList.remove('wl-show');
        ws.classList.add('wl-hide');
        setTimeout(() => ws.style.display = 'none', 750);
      }, 2700);

    }, 650);
  }, 700);
});

/* ─── DARK / LIGHT MODE TOGGLE ───────────────────────────── */
const themeBtn  = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const html      = document.documentElement;

function setTheme(mode) {
  html.setAttribute('data-theme', mode);
  if (themeIcon) {
    themeIcon.className = mode === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
  }
  localStorage.setItem('kvTheme', mode);
}

/* Load saved preference */
const savedTheme = localStorage.getItem('kvTheme') || 'dark';
setTheme(savedTheme);

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });
}

/* ─── MOBILE NAV ─────────────────────────────────────────── */
const navMenu   = document.getElementById('navMenu');
const hamburger = document.getElementById('hamburger');
if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navMenu.classList.toggle('open');
  });
  navMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });
}

/* ─── STICKY NAV ─────────────────────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ─── ACTIVE NAV ─────────────────────────────────────────── */
const secIds   = Array.from(document.querySelectorAll('section[id]'));
const navLinks = document.querySelectorAll('nav#navMenu a');
window.addEventListener('scroll', () => {
  let cur = '';
  secIds.forEach(s => { if (window.scrollY >= s.offsetTop - 130) cur = s.id; });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${cur}`);
  });
}, { passive: true });

/* ─── FADE-IN ON SCROLL ──────────────────────────────────── */
const fadeEls = document.querySelectorAll('.fade-in');
const fadeObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); fadeObs.unobserve(e.target); }
  });
}, { threshold: .08 });
fadeEls.forEach(el => fadeObs.observe(el));

/* Reveal non-fade sections */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity   = '1';
      e.target.style.transform = 'translateY(0)';
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: .06 });
document.querySelectorAll('section:not(.hero)').forEach(s => {
  s.style.opacity   = '0';
  s.style.transform = 'translateY(28px)';
  s.style.transition = 'opacity .7s ease, transform .7s ease';
  revealObs.observe(s);
});

/* ─── SKILL BARS ─────────────────────────────────────────── */
const barObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const bar    = e.target;
    const target = bar.style.width;
    bar.style.width      = '0';
    bar.style.transition = 'none';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.transition = 'width 1.5s cubic-bezier(.4,0,.2,1)';
        bar.style.width      = target;
      });
    });
    barObs.unobserve(bar);
  });
}, { threshold: .4 });
document.querySelectorAll('.bar-fill').forEach(b => barObs.observe(b));

/* ─── TYPING EFFECT ──────────────────────────────────────── */
const WORDS = ['Full Stack Developer', 'AI Enthusiast', 'Creative Coder', 'Cyber Engineer'];
let wi = 0, ci = 0, deleting = false;
function typeEffect() {
  const el = document.getElementById('typing');
  if (!el) return;
  const word = WORDS[wi];
  if (!deleting) {
    el.textContent = word.slice(0, ++ci);
    if (ci === word.length) { deleting = true; setTimeout(typeEffect, 1800); return; }
  } else {
    el.textContent = word.slice(0, --ci);
    if (ci === 0) { deleting = false; wi = (wi + 1) % WORDS.length; }
  }
  setTimeout(typeEffect, deleting ? 40 : 70);
}
typeEffect();

/* ─── ELEGANT CURSOR ─────────────────────────────────────── */
(function initCursor() {
  if (!window.matchMedia('(pointer:fine)').matches) return;

  const dot  = document.createElement('div');
  const ring = document.createElement('div');
  dot.className  = 'cursor-dot';
  ring.className = 'cursor-ring';
  document.body.append(dot, ring);

  let mx = 0, my = 0;  /* mouse — instant             */
  let rx = 0, ry = 0;  /* ring  — lerped              */

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  /* Smooth ring follow */
  (function loop() {
    rx += (mx - rx) * .12;
    ry += (my - ry) * .12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(loop);
  })();

  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = ''; });
})();

/* ─── TIMELINE DOT TOGGLE ────────────────────────────────── */
document.querySelectorAll('.tl-dot').forEach(dot => {
  const card = dot.closest('.tl-item').querySelector('.tl-card');
  if (!card) return;

  /* Set initial card height for smooth animation */
  card.style.maxHeight = card.scrollHeight + 'px';
  card.style.transition = 'max-height .35s ease, opacity .35s ease, padding .35s ease';

  dot.setAttribute('aria-expanded', 'true');

  function toggle() {
    const isOpen = dot.getAttribute('aria-expanded') === 'true';

    if (isOpen) {
      /* Collapse */
      card.style.maxHeight = '0';
      card.style.opacity   = '0';
      card.style.paddingTop    = '0';
      card.style.paddingBottom = '0';
      dot.setAttribute('aria-expanded', 'false');
      dot.classList.add('collapsed');
    } else {
      /* Expand */
      card.style.maxHeight     = card.scrollHeight + 200 + 'px';
      card.style.opacity       = '1';
      card.style.paddingTop    = '';
      card.style.paddingBottom = '';
      dot.setAttribute('aria-expanded', 'true');
      dot.classList.remove('collapsed');
    }
  }

  dot.addEventListener('click', toggle);
  dot.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
});

/* ─── MODAL: IMAGE + VIDEO ───────────────────────────────── */
const modal    = document.getElementById('mediaModal');
const modalImg = document.getElementById('modalImg');
const modalVid = document.getElementById('modalVid');
const closeBtn = document.querySelector('.close');

function openModal(src, type = 'image') {
  if (!modal) return;
  if (type === 'video') {
    modalImg.style.display = 'none';
    modalVid.style.display = 'block';
    /* Reset first so browser registers the new src */
    modalVid.pause();
    modalVid.removeAttribute('src');
    modalVid.load();
    modalVid.src = src;
    modalVid.controls = true;
    modalVid.loop     = false;
    modalVid.muted    = false;
    modalVid.volume   = 1;
    modal.classList.add('open');
    /* Play after a short tick so the element is visible */
    modalVid.addEventListener('canplay', () => {
      modalVid.play().catch(() => {
        /* Autoplay blocked — controls are visible so user can press play */
      });
    }, { once: true });
    modalVid.load();
  } else {
    modalVid.style.display = 'none';
    modalVid.pause();
    modalVid.src = '';
    modalImg.style.display = 'block';
    modalImg.src = src;
    modal.classList.add('open');
  }
}
function closeModal() {
  if (!modal) return;
  modal.classList.remove('open');
  if (modalVid) { modalVid.pause(); modalVid.src = ''; }
}
if (closeBtn) closeBtn.addEventListener('click', closeModal);
window.addEventListener('click',  e => { if (e.target === modal) closeModal(); });
window.addEventListener('keydown',e => { if (e.key === 'Escape') closeModal(); });

/* ─── GALLERY ────────────────────────────────────────────── */
(function initGallery() {
  const track = document.querySelector('.gallery-track');
  if (!track) return;

  let gIdx = 0;

  function items() { return Array.from(track.children); }

  function updateCounter() {
    const el   = document.getElementById('galleryCounter');
    const list = items();
    if (el) el.textContent = list.length ? `${gIdx + 1} / ${list.length}` : '';
  }

  function removeSlide(slide) {
    const list = items();
    const idx  = list.indexOf(slide);
    slide.remove();
    const newList = items();
    if (!newList.length) { gIdx = 0; track.style.transform = 'translateX(0)'; updateCounter(); return; }
    if (gIdx >= newList.length) gIdx = newList.length - 1;
    track.style.transform = `translateX(-${gIdx * 100}%)`;
    updateCounter();
  }

  const go = dir => {
    const list = items();
    if (!list.length) return;
    gIdx = (gIdx + dir + list.length) % list.length;
    track.style.transform = `translateX(-${gIdx * 100}%)`;
    updateCounter();
  };

  document.querySelector('.g-prev')?.addEventListener('click', () => go(-1));
  document.querySelector('.g-next')?.addEventListener('click', () => go(1));

  /* Wire DEL buttons on existing static slides */
  track.querySelectorAll('.gallery-img-slide').forEach(slide => {
    const img = slide.querySelector('img');
    const del = slide.querySelector('.gallery-del-btn');
    img?.addEventListener('click', () => openModal(img.src, 'image'));
    del?.addEventListener('click', e => { e.stopPropagation(); removeSlide(slide); });
  });

  /* Touch/swipe support */
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) go(diff > 0 ? 1 : -1);
  });

  /* ── Add uploaded IMAGE to gallery ── */
  function addGalleryImage(file) {
    const url  = URL.createObjectURL(file);
    const slide = document.createElement('div');
    slide.className = 'gallery-img-slide';

    const img = document.createElement('img');
    img.src = url;
    img.alt = file.name;
    img.addEventListener('click', () => openModal(url, 'image'));

    const del = document.createElement('button');
    del.className   = 'gallery-del-btn';
    del.textContent = 'DEL';
    del.addEventListener('click', e => {
      e.stopPropagation();
      URL.revokeObjectURL(url);
      removeSlide(slide);
    });

    slide.append(img, del);
    track.appendChild(slide);
    gIdx = items().length - 1;
    track.style.transform = `translateX(-${gIdx * 100}%)`;
    updateCounter();
  }

  /* Wire up image upload input only */
  const imgInput = document.getElementById('galleryImgUpload');
  imgInput?.addEventListener('change', e => {
    [...e.target.files].forEach(addGalleryImage);
    imgInput.value = '';
  });

  updateCounter();
})();

/* ─── PROFILE UPLOAD / DELETE ────────────────────────────── */
const upProf  = document.getElementById('uploadProfile');
const profPic = document.getElementById('profilePreview');
const delProf = document.getElementById('deleteProfile');
const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=KV&background=003a44&color=00e5ff&size=200';

if (upProf && profPic) {
  upProf.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = ev => { profPic.src = ev.target.result; };
    r.readAsDataURL(f);
  });
}
if (delProf && profPic) {
  delProf.addEventListener('click', () => {
    profPic.src = 'graduation.jpg';
    profPic.onerror = () => profPic.src = DEFAULT_AVATAR;
  });
}

/* ─── MEDIA UPLOAD (images + videos) ────────────────────── */
function setupMediaUpload(imgInputId, vidInputId, containerId) {
  const imgInp = document.getElementById(imgInputId);
  const vidInp = document.getElementById(vidInputId);
  const cont   = document.getElementById(containerId);
  if (!cont) return;

  /* ── IMAGE ─────────────────────────────────────── */
  function addImage(file) {
    const url  = URL.createObjectURL(file);
    const wrap = document.createElement('div');
    wrap.className = 'media-wrap';

    const badge = document.createElement('div');
    badge.className = 'media-badge';
    badge.textContent = 'IMG';

    const img = document.createElement('img');
    img.src = url;
    img.alt = file.name;
    img.addEventListener('click', () => openModal(url, 'image'));

    const del = document.createElement('button');
    del.className   = 'del-btn';
    del.textContent = 'DEL';
    del.addEventListener('click', e => {
      e.stopPropagation();
      URL.revokeObjectURL(url);
      wrap.remove();
    });

    wrap.append(img, badge, del);
    cont.appendChild(wrap);
  }

  /* ── VIDEO ─────────────────────────────────────── */
  function addVideo(file) {
    /* createObjectURL = streamable blob, no base64 encoding */
    const url  = URL.createObjectURL(file);
    const wrap = document.createElement('div');
    wrap.className = 'media-wrap video-wrap';

    const vid = document.createElement('video');
    vid.src         = url;
    vid.muted       = true;
    vid.loop        = true;
    vid.playsInline = true;
    vid.preload     = 'metadata';

    /* Hover → silent preview */
    wrap.addEventListener('mouseenter', () => vid.play().catch(() => {}));
    wrap.addEventListener('mouseleave', () => { vid.pause(); vid.currentTime = 0; });

    /* Play icon overlay */
    const playIcon = document.createElement('div');
    playIcon.className   = 'vid-play-icon';
    playIcon.innerHTML   = '&#9654;';

    /* Filename label */
    const label = document.createElement('div');
    label.className = 'vid-label';
    label.textContent = file.name.length > 22
      ? file.name.slice(0, 20) + '\u2026'
      : file.name;

    const badge = document.createElement('div');
    badge.className = 'media-badge';
    badge.textContent = 'VID';

    const del = document.createElement('button');
    del.className   = 'del-btn';
    del.textContent = 'DEL';
    del.addEventListener('click', e => {
      e.stopPropagation();
      vid.pause(); vid.src = '';
      URL.revokeObjectURL(url);
      wrap.remove();
    });

    /* Click card → open fullscreen modal */
    wrap.addEventListener('click', () => openModal(url, 'video'));

    wrap.append(vid, playIcon, badge, label, del);
    cont.appendChild(wrap);
  }

  if (imgInp) {
    imgInp.addEventListener('change', e => {
      [...e.target.files].forEach(addImage);
      imgInp.value = '';
    });
  }
  if (vidInp) {
    vidInp.addEventListener('change', e => {
      [...e.target.files].forEach(addVideo);
      vidInp.value = '';
    });
  }
}

setupMediaUpload('uploadSaasImg',    'uploadSaasVid',    'saasMedia');
setupMediaUpload('uploadWorkoutImg', 'uploadWorkoutVid', 'workoutMedia');
setupMediaUpload('uploadCertImg',    'uploadCertVid',    'certMedia');

/* ── VIDEO SECTION: video-only, its own unique IDs ───────── */
setupMediaUpload(null, 'uploadVidMain', 'vidMainMedia');

/* ─── CHAT ───────────────────────────────────────────────── */
const chatBtn  = document.querySelector('.chat-btn');
const chatBox  = document.querySelector('.chat-box');
const chatInp  = document.getElementById('chatInput');
const chatMsgs = document.getElementById('chatMessages');

const BOT_REPLIES = [
  "Hello! I'm Klint's AI assistant. How can I help?",
  "That's a great question! Klint specializes in web development and AI integration.",
  "Feel free to check the Projects section for more of Klint's work!",
  "Klint is passionate about building clean, functional interfaces.",
  "You can reach Klint via the social links in the footer.",
];
let botIdx = 0;

function addMsg(text, role) {
  if (!chatMsgs) return;
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.textContent = text;
  chatMsgs.appendChild(div);
  chatMsgs.scrollTop = chatMsgs.scrollHeight;
}

if (chatBtn && chatBox) {
  chatBtn.addEventListener('click', () => {
    const isOpen = chatBox.style.display === 'flex';
    chatBox.style.display = isOpen ? 'none' : 'flex';
    if (!isOpen && chatMsgs && chatMsgs.children.length === 0) {
      setTimeout(() => addMsg(BOT_REPLIES[0], 'bot'), 300);
      botIdx = 1;
    }
  });
}

if (chatInp) {
  chatInp.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !chatInp.value.trim()) return;
    addMsg(chatInp.value.trim(), 'user');
    const reply = BOT_REPLIES[botIdx % BOT_REPLIES.length];
    chatInp.value = '';
    botIdx++;
    setTimeout(() => addMsg(reply, 'bot'), 600);
  });
}

/* ─── CURSOR HOVER (works on dynamically added elements too) ─ */
document.addEventListener('mouseover', e => {
  if (e.target.closest('a, button, label, .tl-dot, .del-btn, .g-btn, .media-wrap, .svc-card, .tl-card'))
    document.body.classList.add('cursor-hover');
});
document.addEventListener('mouseout', e => {
  if (e.target.closest('a, button, label, .tl-dot, .del-btn, .g-btn, .media-wrap, .svc-card, .tl-card'))
    document.body.classList.remove('cursor-hover');
});

/* ─── SUBTLE FLICKER (softer) ────────────────────────────── */
setInterval(() => {
  if (Math.random() < .015) {
    document.body.style.filter = 'brightness(1.06)';
    setTimeout(() => document.body.style.filter = '', 55);
  }
}, 4000);

/* ─── DYNAMIC RECENT PROJECTS ────────────────────────────── */
(function initMiniProjects() {
  const addBtn      = document.getElementById('addProjectBtn');
  const projList    = document.getElementById('miniProjList');
  const projModal   = document.getElementById('projModal');
  const modalName   = document.getElementById('projModalName');
  const modalDesc   = document.getElementById('projModalDesc');
  const modalSave   = document.getElementById('projModalSave');
  const modalCancel = document.getElementById('projModalCancel');
  if (!addBtn || !projList || !projModal) return;

  let editTarget = null; // the card being edited, or null for new

  /* Seed with one default card */
  const defaults = [
    { name: 'Project Name', desc: 'Short description of the project goes here.' }
  ];
  defaults.forEach(d => createCard(d.name, d.desc));

  /* Open modal for adding */
  addBtn.addEventListener('click', () => {
    editTarget = null;
    modalName.value = '';
    modalDesc.value = '';
    projModal.classList.add('open');
    setTimeout(() => modalName.focus(), 60);
  });

  /* Close modal */
  function closeModal() { projModal.classList.remove('open'); }
  modalCancel.addEventListener('click', closeModal);
  projModal.addEventListener('click', e => { if (e.target === projModal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  /* Save */
  modalSave.addEventListener('click', () => {
    const name = modalName.value.trim() || 'Untitled Project';
    const desc = modalDesc.value.trim() || 'No description.';
    if (editTarget) {
      editTarget.querySelector('h3').textContent = name;
      editTarget.querySelector('p').textContent  = desc;
    } else {
      createCard(name, desc);
    }
    closeModal();
  });

  /* Allow Enter in name field to move to description */
  modalName.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); modalDesc.focus(); }
  });

  /* Build a card element */
  function createCard(name, desc) {
    const card = document.createElement('div');
    card.className = 'mini-card';

    const h3 = document.createElement('h3');
    h3.textContent = name;

    const p = document.createElement('p');
    p.textContent = desc;

    const actions = document.createElement('div');
    actions.className = 'mini-card-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'mc-btn mc-btn-edit';
    editBtn.textContent = 'EDIT';
    editBtn.addEventListener('click', () => {
      editTarget     = card;
      modalName.value = h3.textContent;
      modalDesc.value = p.textContent;
      projModal.classList.add('open');
      setTimeout(() => modalName.focus(), 60);
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'mc-btn mc-btn-del';
    delBtn.textContent = 'DEL';
    delBtn.addEventListener('click', () => card.remove());

    actions.append(editBtn, delBtn);
    card.append(h3, p, actions);
    projList.appendChild(card);
  }
})();