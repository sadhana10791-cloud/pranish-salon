(() => {
  const loader = document.getElementById('loader');
  document.body.classList.add('loading');
  window.addEventListener('load', () => {
    window.setTimeout(() => {
      loader?.classList.add('is-hidden');
      document.body.classList.remove('loading');
    }, 650);
  });

  const header = document.querySelector('.site-header');
  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 35);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    mainNav?.classList.toggle('open', open);
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  mainNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
  }));

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  // Gentle pointer tilt on service cards; disabled for touch and reduced-motion users.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduceMotion && finePointer) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // Subtle hero parallax on larger screens.
  const heroPhoto = document.querySelector('.hero-photo');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (reduceMotion || window.innerWidth < 761 || ticking || !heroPhoto) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = Math.min(window.scrollY * 0.16, 115);
      heroPhoto.style.backgroundPosition = `center calc(38% + ${y}px)`;
      ticking = false;
    });
  }, { passive: true });

  // Set sensible date bounds and current year.
  const dateInput = document.getElementById('visitDate');
  if (dateInput) {
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = localDate;
    dateInput.value = localDate;
  }
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const form = document.getElementById('bookingForm');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    const phone = String(data.get('phone')).trim();
    const service = String(data.get('service'));
    const date = String(data.get('date'));
    const time = String(data.get('time'));
    const number = String(data.get('bookingNumber'));
    if (time < '07:30' || time > '20:00') {
      document.getElementById('formHint').textContent = 'Please choose a time between 7:30 AM and 8:00 PM.';
      return;
    }
    const message = [
      'Hello PRANISH SALON! I would like to request an appointment.',
      '',
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Service: ${service}`,
      `Preferred date: ${date}`,
      `Preferred time: ${time}`,
      '',
      'Please confirm availability. Thank you!'
    ].join('\n');
    const url = `https://wa.me/91${number}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    document.getElementById('formHint').textContent = 'WhatsApp opened with your appointment request. Please send the message to complete your request.';
  });
})();
