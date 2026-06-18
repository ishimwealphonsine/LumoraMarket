document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.querySelector('.lumora-navbar');
  const toast = document.querySelector('.lumora-toast');
  const countdown = document.querySelector('[data-countdown]');
  const aiButton = document.querySelector('[data-ai-button]');
  const aiPanel = document.querySelector('[data-ai-panel]');
  const aiClose = document.querySelector('[data-ai-close]');

  const setNavShadow = () => {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  setNavShadow();
  window.addEventListener('scroll', setNavShadow);

  if (toast) {
    setTimeout(() => toast.classList.add('hide'), 3500);
  }

  document.querySelectorAll('.product-card, .info-panel, .summary-panel, .lumora-form, .stat-card, .category-card, .empty-state').forEach((element) => {
    element.classList.add('reveal');
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((element, index) => {
    element.style.setProperty('--reveal-delay', `${Math.min(index % 6, 5) * 70}ms`);
    revealObserver.observe(element);
  });

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count-to]').forEach((counter) => counterObserver.observe(counter));

  document.querySelectorAll('[data-language-select], [data-currency-select]').forEach((select) => {
    const key = select.matches('[data-language-select]') ? 'lumoraLanguage' : 'lumoraCurrency';
    const savedValue = localStorage.getItem(key);
    if (savedValue) select.value = savedValue;
    select.addEventListener('change', () => {
      localStorage.setItem(key, select.value);
      showMiniNotice(`${select.value} selected`);
    });
  });

  document.querySelectorAll('.wishlist-btn').forEach((button) => {
    const productId = button.dataset.productId;
    const savedItems = JSON.parse(localStorage.getItem('lumoraWishlist') || '[]');
    if (savedItems.includes(productId)) button.classList.add('is-active');

    button.addEventListener('click', (event) => {
      event.preventDefault();
      const items = JSON.parse(localStorage.getItem('lumoraWishlist') || '[]');
      const nextItems = items.includes(productId)
        ? items.filter((item) => item !== productId)
        : [...items, productId];
      localStorage.setItem('lumoraWishlist', JSON.stringify(nextItems));
      button.classList.toggle('is-active', nextItems.includes(productId));
      showMiniNotice(nextItems.includes(productId) ? 'Saved to wishlist' : 'Removed from wishlist');
    });
  });

  document.querySelectorAll('[data-stepper]').forEach((stepper) => {
    const input = stepper.querySelector('input');
    stepper.querySelectorAll('[data-step]').forEach((button) => {
      button.addEventListener('click', () => {
        const step = Number(button.dataset.step);
        const min = Number(input.min) || 1;
        const max = Number(input.max) || 999;
        input.value = Math.max(min, Math.min(max, (Number(input.value) || min) + step));
      });
    });
  });

  const galleryMain = document.querySelector('[data-gallery-main]');
  document.querySelectorAll('[data-gallery-thumb]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!galleryMain) return;
      galleryMain.src = button.dataset.galleryThumb;
      document.querySelectorAll('[data-gallery-thumb]').forEach((thumb) => thumb.classList.remove('is-active'));
      button.classList.add('is-active');
    });
  });

  if (aiButton && aiPanel) {
    aiButton.addEventListener('click', () => {
      aiPanel.hidden = !aiPanel.hidden;
    });
  }

  if (aiClose && aiPanel) {
    aiClose.addEventListener('click', () => {
      aiPanel.hidden = true;
    });
  }

  if (countdown) {
    let seconds = 4 * 60 * 60;
    setInterval(() => {
      seconds = Math.max(0, seconds - 1);
      const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
      const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
      const s = String(seconds % 60).padStart(2, '0');
      countdown.textContent = `${h}:${m}:${s}`;
    }, 1000);
  }
});

function showMiniNotice(message) {
  const notice = document.createElement('div');
  notice.className = 'mini-notice';
  notice.textContent = message;
  document.body.appendChild(notice);
  setTimeout(() => notice.remove(), 1800);
}

function animateCounter(element) {
  const target = Number(element.dataset.countTo) || 0;
  const duration = 900;
  const start = performance.now();

  const tick = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    element.textContent = Math.floor(target * easeOutCubic(progress));
    if (progress < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

function easeOutCubic(value) {
  return 1 - Math.pow(1 - value, 3);
}
