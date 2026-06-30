document.addEventListener('DOMContentLoaded', function () {
  const preloader = document.getElementById('preloader');
  setTimeout(() => {
    if (preloader) {
      preloader.style.opacity = '0';
      preloader.style.pointerEvents = 'none';
      setTimeout(() => preloader.remove(), 500);
    }
  }, 1200);

  const revealElements = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((el) => observer.observe(el));

  const counters = document.querySelectorAll('.stat-value');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1600;
    let start = 0;
    const stepTime = Math.max(Math.floor(duration / target), 20);
    const startTime = performance.now();

    function update(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const current = Math.floor(progress * target);
      el.textContent = current;
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target + (target > 1 ? '+' : '');
      }
    }

    requestAnimationFrame(update);
  }

  const heroSection = document.querySelector('.hero-section');
  const heroBg = document.querySelector('.hero-bg');
  const heroLogoBg = document.querySelector('.hero-logo-bg');
  const glowLayers = document.querySelectorAll('.hero-glow');
  const particles = document.querySelectorAll('.particle');
  const motion = { x: 0, y: 0, tx: 0, ty: 0 };

  if (heroSection) {
    heroSection.addEventListener('mousemove', (event) => {
      const rect = heroSection.getBoundingClientRect();
      motion.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      motion.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    heroSection.addEventListener('mouseleave', () => {
      motion.x = 0;
      motion.y = 0;
    });

    const updateHeroMotion = () => {
      motion.tx += (motion.x - motion.tx) * 0.08;
      motion.ty += (motion.y - motion.ty) * 0.08;

      if (heroBg) {
        heroBg.style.transform = `translate3d(${motion.tx * 14}px, ${motion.ty * 14}px, 0)`;
      }

      if (heroLogoBg) {
        heroLogoBg.style.transform = `translate3d(${motion.tx * 18}px, ${motion.ty * 18}px, 0) scale(1.02)`;
      }

      glowLayers.forEach((glow, index) => {
        const multiplier = index === 0 ? 1 : index === 1 ? -0.8 : 1.4;
        glow.style.transform = `translate3d(${motion.tx * 16 * multiplier}px, ${motion.ty * 16 * multiplier}px, 0)`;
      });

      particles.forEach((particle, index) => {
        const depth = index % 2 === 0 ? 1.3 : -1.1;
        particle.style.transform = `translate3d(${motion.tx * 10 * depth}px, ${motion.ty * 10 * depth}px, 0)`;
      });

      const intensity = 0.28 + Math.min(0.55, Math.abs(motion.tx) * 0.4 + Math.abs(motion.ty) * 0.35);
      glowLayers.forEach((glow) => {
        glow.style.opacity = `${intensity}`;
      });

      requestAnimationFrame(updateHeroMotion);
    };

    requestAnimationFrame(updateHeroMotion);
  }

  const mapButton = document.querySelector('.map-button');
  const mapPlaceholder = document.querySelector('.map-placeholder');

  if (mapButton && mapPlaceholder) {
    const glow = document.createElement('span');
    glow.className = 'map-button-glow';
    mapPlaceholder.appendChild(glow);

    const updateMapButtonState = (event) => {
      const rect = mapButton.getBoundingClientRect();
      const distance = Math.hypot(
        event.clientX - (rect.left + rect.width / 2),
        event.clientY - (rect.top + rect.height / 2)
      );
      const maxDistance = 180;
      const proximity = Math.max(0, Math.min(1, 1 - distance / maxDistance));

      if (proximity > 0) {
        mapButton.classList.add('nearby');
        mapButton.style.transform = `translateX(-50%) translateY(-${Math.min(10, proximity * 18)}px) scale(${1 + proximity * 0.03})`;
        glow.style.opacity = `${proximity}`;
        glow.style.transform = `translateX(-50%) translateY(${Math.min(10, -proximity * 10)}px)`;
      } else {
        mapButton.classList.remove('nearby');
        mapButton.style.transform = 'translateX(-50%)';
        glow.style.opacity = '0';
      }
    };

    mapPlaceholder.addEventListener('mousemove', updateMapButtonState);
    mapPlaceholder.addEventListener('mouseleave', () => {
      mapButton.classList.remove('nearby');
      mapButton.style.transform = 'translateX(-50%)';
      glow.style.opacity = '0';
    });
  }

  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      if (button) {
        button.textContent = 'Message Sent';
      }
      form.reset();
      setTimeout(() => {
        if (button) button.textContent = 'Submit Message';
      }, 2000);
    });
  }
});
