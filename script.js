document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Helpers ---------- */
  const $  = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Year in footer ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile menu toggle ---------- */
  const toggle = $('.nav-toggle');
  const menu   = $('.nav-links');
  let savedScrollY = 0;

  function lockBody() {
    savedScrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.width = '100%';
  }
  function unlockBody() {
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    window.scrollTo(0, savedScrollY);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.classList.toggle('x', open);
      if (open) lockBody(); else unlockBody();
    });
  }

  /* ---------- Init AOS ---------- */
  window.addEventListener('load', () => {
    if (window.AOS) AOS.init({ duration:700, easing:'ease-out-cubic', once:true });
  });

  /* ---------- Modals ---------- */
  function openModal(sel){
    const m = $(sel);
    if (!m) return;
    m.setAttribute('aria-hidden','false');
  }
  function closeModal(el){
    const m = el.closest('.modal');
    if (!m) return;
    m.setAttribute('aria-hidden','true');
  }
  $$('[data-open]').forEach(el =>
    el.addEventListener('click', () => openModal(el.getAttribute('data-open')))
  );
  $$('[data-close]').forEach(el =>
    el.addEventListener('click', () => closeModal(el))
  );
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape')
      $$('.modal').forEach(m => m.setAttribute('aria-hidden','true'));
  });

  /* ---------- Contact form ---------- */
  const form = $('#contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const msg = $('#form-message');
      if (msg){
        msg.textContent = 'Thank you for your message! I will get back to you soon.';
        msg.style.display = 'block';
        setTimeout(()=> msg.style.display='none', 5000);
      }
      form.reset();
    });
  }

  /* ---------- Parallax effect ---------- */
  (function(){
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const layers = $$('[data-parallax]');
    if (!layers.length) return;

    const cfg = layers.map(el => ({
      el,
      speed: Math.min(Math.max(parseFloat(el.dataset.speed || '0.15'), -1), 1)
    }));

    let raf = null;
    function frame(){
      raf = null;
      const vh = window.innerHeight;
      for (const {el, speed} of cfg){
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh*2) continue;
        const distanceFromCenter = (r.top + r.height/2) - vh/2;
        const offset = distanceFromCenter * speed * -0.35;
        el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      }
    }
    function request(){
      if (!raf) raf = requestAnimationFrame(frame);
    }

    window.addEventListener('scroll', request, { passive:true });
    window.addEventListener('resize', request, { passive:true });
    request();
  })();

  /* ---------- Scroll spy ---------- */
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const links    = Array.from(document.querySelectorAll('.nav-link'));
  function setActive(id){
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
  }

  if ('IntersectionObserver' in window && sections.length){
    const io = new IntersectionObserver(entries => {
      let topMost = null, topY = Infinity;
      for (const e of entries){
        if (!e.isIntersecting) continue;
        const y = e.target.getBoundingClientRect().top;
        if (y >= 0 && y < topY){ topY = y; topMost = e.target; }
      }
      if (topMost) setActive(topMost.id);
    }, { rootMargin: '-20% 0px -70% 0px', threshold:[0,.25,.5,.75,1] });
    sections.forEach(s => io.observe(s));
  }

  links.forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const id = a.getAttribute('href').slice(1);
      const t = document.getElementById(id);
      if (!t) return;
      history.replaceState(null, '', `#${id}`);
      t.scrollIntoView({ behavior:'smooth', block:'start' });
    });
  });

  /* ---------- Focus mode ---------- */
  const focusBtn = $('#focus-toggle');
  if (focusBtn){
    focusBtn.addEventListener('click', () => {
      const active = document.body.classList.toggle('focus-mode');
      focusBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if ('IntersectionObserver' in window){
      const io2 = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) e.target.classList.add('in-view');
          else e.target.classList.remove('in-view');
        });
      }, { threshold:0.3 });
      sections.forEach(s => io2.observe(s));
    }
  }

  /* ---------- Custom cursor ---------- */
  const dot = $('.cursor-dot');
  const ring = $('.cursor-ring');
  if (dot && ring){
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX; mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });
    function animate(){
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
      requestAnimationFrame(animate);
    }
    animate();

    $$('a, button, .btn, .nav-link').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('active'));
      el.addEventListener('mouseleave', () => ring.classList.remove('active'));
    });
  }
});
