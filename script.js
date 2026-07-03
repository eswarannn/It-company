document.addEventListener('DOMContentLoaded', function () {
  const cursorGlow = document.getElementById('cursorGlow');
  const progressBar = document.getElementById('scrollProgressBar');
  const progressFill = document.getElementById('scrollProgressFill');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Lightweight scroll progress indicator that updates smoothly with requestAnimationFrame.
  let frameId = null;
  let targetProgress = 0;
  let currentProgress = 0;

  const updateScrollProgress = () => {
    if (!progressBar || !progressFill) {
      return;
    }

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const nextProgress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

    targetProgress = nextProgress;
    progressBar.classList.toggle('is-visible', targetProgress > 0.001);

    if (reduceMotion) {
      currentProgress = targetProgress;
      progressFill.style.transform = `scaleX(${currentProgress})`;
      return;
    }

    currentProgress += (targetProgress - currentProgress) * 0.16;
    progressFill.style.transform = `scaleX(${currentProgress})`;

    if (Math.abs(targetProgress - currentProgress) > 0.001) {
      frameId = requestAnimationFrame(updateScrollProgress);
    } else {
      frameId = null;
    }
  };

  const scheduleScrollProgress = () => {
    if (!frameId) {
      frameId = requestAnimationFrame(updateScrollProgress);
    }
  };

  window.addEventListener('scroll', scheduleScrollProgress, { passive: true });
  window.addEventListener('resize', scheduleScrollProgress);
  scheduleScrollProgress();
  const cursorImage = document.getElementById('cursorImage');
  const preloader = document.getElementById('preloader');

  // Global cursor-tracking animation for buttons only
  const selectAllButtons = () => {
    const buttons = document.querySelectorAll('button, a[class*="btn"]');
    return buttons;
  };

  const initializeButtonInteraction = () => {
    const buttons = selectAllButtons();

    buttons.forEach((btn) => {
      let light = btn.querySelector('.interactive-light');
      if (!light) {
        light = document.createElement('div');
        light.className = 'interactive-light';
        btn.appendChild(light);
      }

      let isHovering = false;
      let mouseX = 0;
      let mouseY = 0;
      let animationFrameId;

      const updateLightPosition = () => {
        if (isHovering && light) {
          light.style.left = `${mouseX}px`;
          light.style.top = `${mouseY}px`;
        }
        if (isHovering) {
          animationFrameId = requestAnimationFrame(updateLightPosition);
        }
      };

      btn.addEventListener('mouseenter', () => {
        isHovering = true;
        if (light) light.style.opacity = '1';
        updateLightPosition();
      });

      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((mouseY - centerY) / centerY) * 6;
        const rotateY = ((mouseX - centerX) / centerX) * -6;

        btn.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
      });

      btn.addEventListener('mouseleave', () => {
        isHovering = false;
        if (light) light.style.opacity = '0';
        btn.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
        cancelAnimationFrame(animationFrameId);
      });
    });
  };

  initializeButtonInteraction();


  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;

  const animateCursor = () => {
    currentX += (targetX - currentX) * 0.16;
    currentY += (targetY - currentY) * 0.16;

    if (cursorGlow) {
      cursorGlow.style.left = `${currentX}px`;
      cursorGlow.style.top = `${currentY}px`;
    }

    if (cursorImage) {
      cursorImage.style.left = `${currentX}px`;
      cursorImage.style.top = `${currentY}px`;
    }

    requestAnimationFrame(animateCursor);
  };

  window.addEventListener('mousemove', (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (cursorGlow) {
      cursorGlow.classList.add('is-visible');
    }
    if (cursorImage) {
      cursorImage.classList.add('is-visible');
    }
  });

  window.addEventListener('mouseleave', () => {
    if (cursorGlow) {
      cursorGlow.classList.remove('is-visible');
    }
    if (cursorImage) {
      cursorImage.classList.remove('is-visible');
    }
  });

  window.addEventListener('mousedown', () => {
    if (cursorImage) {
      cursorImage.classList.add('is-clicked');
    }
  });

  window.addEventListener('mouseup', () => {
    if (cursorImage) {
      cursorImage.classList.remove('is-clicked');
    }
  });

  window.addEventListener('click', () => {
    if (cursorImage) {
      cursorImage.classList.add('is-clicked');
      setTimeout(() => {
        cursorImage.classList.remove('is-clicked');
      }, 140);
    }
  });

  animateCursor();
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
    form.addEventListener('submit', async function (event) {
      event.preventDefault();

      const button = form.querySelector('button[type="submit"]');
      const formData = new FormData(form);
      const payload = Object.fromEntries(formData.entries());

      if (button) {
        button.disabled = true;
        button.textContent = 'Sending...';
      }

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Submission failed.');
        }

        if (button) {
          button.textContent = 'Message Sent';
        }
        form.reset();
      } catch (error) {
        if (button) {
          button.textContent = 'Try Again';
        }
        console.error('Contact form submission failed:', error);
      } finally {
        setTimeout(() => {
          if (button) {
            button.disabled = false;
            button.textContent = 'Submit Message';
          }
        }, 2000);
      }
    });
  }
});
