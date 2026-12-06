/* ============================================================
   script.js — Scroll-based navigation
   Scroll করলে section পর পর আসে, nav click এ smooth scroll
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    initMobileMenu();
    initSearch();
    initPhotoTilt();
    initRevealObserver();
    initScrollSpy();
});

/* ============================================================
   SECTION LIST
   ============================================================ */
const sectionOrder = ['about', 'academic', 'learning', 'skills', 'projects', 'video-cv', 'personal', 'contact'];
let currentSection = 'about';

/* ============================================================
   NAVIGATION — click scrolls to section
   ============================================================ */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    // Mark first section active on load
    setActiveNav('about');

    navLinks.forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const id = link.dataset.section || link.getAttribute('href').replace('#','');
            scrollToSection(id);
            document.getElementById('mainNav')?.classList.remove('active');
            document.getElementById('mobileMenuToggle')?.classList.remove('active');
        });
    });
}

function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;

    // offset for fixed header
    const headerH = document.getElementById('main-header')?.offsetHeight || 72;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH + 1;

    window.scrollTo({ top, behavior: 'smooth' });
}

function setActiveNav(id) {
    currentSection = id;
    window.dispatchEvent(new CustomEvent('sectionchange', { detail: id }));
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.section === id);
    });
    // mark active-section class for any CSS that depends on it
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.toggle('active-section', sec.id === id);
    });
}

/* ============================================================
   SCROLL SPY — highlights nav as you scroll
   ============================================================ */
function initScrollSpy() {
    const headerH = document.getElementById('main-header')?.offsetHeight || 72;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setActiveNav(entry.target.id);
            }
        });
    }, {
        rootMargin: `-${headerH}px 0px -55% 0px`,
        threshold: 0
    });

    sectionOrder.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
    });
}

/* ============================================================
   REVEAL ANIMATION — IntersectionObserver
   ============================================================ */
function initRevealObserver() {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.10, rootMargin: '0px 0px -30px 0px' });

    document.querySelectorAll('.reveal').forEach((el, i) => {
        el.style.transitionDelay = `${(i % 8) * 0.07}s`;
        revealObserver.observe(el);
    });
}

/* ============================================================
   THEME TOGGLE
   ============================================================ */
function initTheme() {
    const btn   = document.getElementById('modeToggle');
    const saved = localStorage.getItem('theme');

    if (saved === 'light') {
        document.body.classList.add('light-mode');
        setToggleUI(true);
    }

    btn?.addEventListener('click', () => {
        const isLight = document.body.classList.toggle('light-mode');
        setToggleUI(isLight);
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
}

function setToggleUI(isLight) {
    const btn = document.getElementById('modeToggle');
    if (!btn) return;
    btn.querySelector('i').className  = isLight ? 'fas fa-moon' : 'fas fa-sun';
    btn.querySelector('span').textContent = isLight ? 'Dark' : 'Light';
}

/* ============================================================
   MOBILE MENU
   ============================================================ */
function initMobileMenu() {
    const toggle = document.getElementById('mobileMenuToggle');
    const nav    = document.getElementById('mainNav');

    toggle?.addEventListener('click', () => {
        nav?.classList.toggle('active');
        toggle.classList.toggle('active');
    });

    document.addEventListener('click', e => {
        if (nav && toggle && !nav.contains(e.target) && !toggle.contains(e.target)) {
            nav.classList.remove('active');
            toggle.classList.remove('active');
        }
    });
}

/* ============================================================
   SEARCH WITH AUTOCOMPLETE
   ============================================================ */
function initSearch() {
    const input = document.getElementById('searchInput');
    const box   = document.getElementById('suggestions');

    const items = [
        { id: 'about',    label: 'About Me' },
        { id: 'academic', label: 'Academic Background' },
        { id: 'learning', label: 'Self Learning' },
        { id: 'skills',   label: 'Technical Skills' },
        { id: 'projects', label: 'My Projects' },
        { id: 'video-cv', label: 'Resume & CV' },
        { id: 'personal', label: 'Personal Information' },
        { id: 'contact',  label: 'Contact' }
    ];

    input?.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        box.innerHTML = '';
        if (!q) { box.style.display = 'none'; return; }

        const matches = items.filter(it => it.label.toLowerCase().includes(q));
        if (!matches.length) { box.style.display = 'none'; return; }

        matches.forEach(it => {
            const d = document.createElement('div');
            d.textContent = it.label;
            d.addEventListener('click', () => {
                scrollToSection(it.id);
                input.value = '';
                box.style.display = 'none';
            });
            box.appendChild(d);
        });
        box.style.display = 'block';
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('.search-container')) box.style.display = 'none';
    });
    input?.addEventListener('keydown', e => {
        if (e.key === 'Escape') { box.style.display = 'none'; input.blur(); }
    });
}

/* ============================================================
   PHOTO 3D TILT
   ============================================================ */
function initPhotoTilt() {
    const photo = document.getElementById('photo3d');
    if (!photo) return;

    photo.addEventListener('mousemove', e => {
        const r  = photo.getBoundingClientRect();
        const rx = ((e.clientY - r.top)  - r.height / 2) / 12;
        const ry = (r.width  / 2 - (e.clientX - r.left)) / 12;
        photo.querySelector('img').style.transform =
            `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.06)`;
    });

    photo.addEventListener('mouseleave', () => {
        photo.querySelector('img').style.transform = '';
    });
}

/* ============================================================
   HIRE ME FORM
   ============================================================ */
/* Where messages are delivered. Change here if your email / number changes. */
const CONTACT = { email: 'abiur241-15-004@diu.edu.bd', phone: '8801309208198' };

async function handleHireSubmit() {
    const val = id => document.getElementById(id)?.value.trim();
    const name = val('hireName'), email = val('hireEmail'), subject = document.getElementById('hireSubject')?.selectedOptions[0]?.text || '', message = val('hireMessage');
    const btn = document.getElementById('hireSubmitBtn');
    const success = document.getElementById('hireSuccess');
    const fallback = document.getElementById('hireFallback');

    // Validate
    let valid = true;
    ['hireName', 'hireEmail', 'hireSubject', 'hireMessage'].forEach(id => {
        const el = document.getElementById(id);
        const bad = !el.value.trim() || (id === 'hireEmail' && !/^\S+@\S+\.\S+$/.test(el.value.trim()));
        if (bad) {
            el.style.borderColor = '#ef4444';
            el.style.animation = 'shake 0.4s ease';
            setTimeout(() => { el.style.animation = ''; el.style.borderColor = ''; }, 600);
            valid = false;
            if (id === 'hireSubject') { const c = document.querySelector('.hire-chips'); c?.classList.add('err'); setTimeout(() => c?.classList.remove('err'), 700); }
        }
    });
    if (!valid) return;

    const label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Sending…</span>';
    if (fallback) fallback.style.display = 'none';

    const text = `Hire Me — ${subject}\n\nName: ${name}\nEmail: ${email}\n\n${message}`;
    try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 15000);
        const res = await fetch(`https://formsubmit.co/ajax/${CONTACT.email}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                name, email, subject_choice: subject, message,
                _subject: `Portfolio Hire Me — ${subject} (${name})`,
                _template: 'table', _captcha: 'false'
            }),
            signal: ctrl.signal
        });
        clearTimeout(timer);
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !(data.success === true || data.success === 'true')) throw new Error(data.message || 'send failed');

        document.querySelector('.hire-form-grid').style.display = 'none';
        document.querySelector('.form-footer').style.display = 'none';
        if (success) success.style.display = 'flex';
    } catch (err) {
        // Could not auto-send: keep the message and offer direct channels (email app / WhatsApp / SMS)
        btn.disabled = false;
        btn.innerHTML = label;
        if (fallback) {
            document.getElementById('fbMail').href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Hire Me — ' + subject)}&body=${encodeURIComponent(text)}`;
            document.getElementById('fbWa').href = `https://wa.me/${CONTACT.phone}?text=${encodeURIComponent(text)}`;
            document.getElementById('fbSms').href = `sms:+${CONTACT.phone}?&body=${encodeURIComponent(text)}`;
            fallback.style.display = 'block';
        }
    }
}

/* Console easter egg */
console.log('%c Md. Abiur Rahman | Portfolio ','background:linear-gradient(135deg,#38bdf8,#818cf8);color:#fff;padding:10px 20px;font-size:15px;font-weight:700;border-radius:6px;');
