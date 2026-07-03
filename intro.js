import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';

document.addEventListener('DOMContentLoaded', () => {
  const introScene = document.getElementById('introScene');
  const introCanvas = document.getElementById('introCanvas');
  const skipButton = document.getElementById('introSkip');
  const pageShell = document.querySelector('.page-shell');
  const terminalLines = document.querySelectorAll('.intro-terminal-line');
  const logoText = document.querySelector('.intro-logo-text');

  if (!introScene || !introCanvas || !pageShell) {
    return;
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let introComplete = false;
  let animationFrameId = null;
  let skipTimer = null;
  let autoTimer = null;

  const renderer = new THREE.WebGLRenderer({
    canvas: introCanvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 250);
  camera.position.set(0, 0, 5.2);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), reduceMotion ? 0.75 : 1.4, 0.4, 0.1));

  const sceneGroup = new THREE.Group();
  scene.add(sceneGroup);

  const ambientLight = new THREE.AmbientLight(0x1a3d5f, 0.45);
  scene.add(ambientLight);
  const pointLight = new THREE.PointLight(0xff7a1a, 18, 90, 2);
  pointLight.position.set(0, 0, 12);
  scene.add(pointLight);

  const coreGroup = new THREE.Group();
  scene.add(coreGroup);

  const coreSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.1, 2),
    new THREE.MeshPhysicalMaterial({
      color: 0xff6a00,
      emissive: 0xff6a00,
      emissiveIntensity: 1.35,
      metalness: 0.15,
      roughness: 0.2,
      transparent: true,
      opacity: 0.95
    })
  );
  coreSphere.position.set(0, 0, -6);
  coreGroup.add(coreSphere);

  const coreGlow = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.5, 2),
    new THREE.MeshBasicMaterial({ color: 0xff8f3d, transparent: true, opacity: 0.16, side: THREE.BackSide })
  );
  coreGlow.position.copy(coreSphere.position);
  coreGroup.add(coreGlow);

  const ringGroup = new THREE.Group();
  scene.add(ringGroup);
  const rings = [];
  for (let i = 0; i < 28; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.2 + i * 0.28, 0.01 + (i % 3) * 0.004, 10, 120),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x4bb3ff : 0xff8f3d, transparent: true, opacity: 0.48, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    ring.position.z = -18 - i * 1.35;
    ring.rotation.x = Math.PI / 2;
    ringGroup.add(ring);
    rings.push(ring);
  }

  const grid = new THREE.GridHelper(24, 24, 0x4bb3ff, 0x2a2a44);
  grid.material.opacity = 0.16;
  grid.material.transparent = true;
  grid.position.z = -22;
  scene.add(grid);

  const streakGeometry = new THREE.PlaneGeometry(0.15, 1.1);
  const streakMaterial = new THREE.MeshBasicMaterial({ color: 0xffc37a, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending });
  const streaks = [];
  for (let i = 0; i < 80; i += 1) {
    const streak = new THREE.Mesh(streakGeometry, streakMaterial.clone());
    streak.position.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 12, -30 - Math.random() * 60);
    streak.rotation.z = (Math.random() - 0.5) * 0.8;
    streakScale = 0.7 + Math.random() * 1.4;
    streak.scale.set(streakScale, streakScale, streakScale);
    streak.userData.speed = 0.008 + Math.random() * 0.012;
    sceneGroup.add(streak);
    streaks.push(streak);
  }

  const particleCount = 280;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 24;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
    particlePositions[i * 3 + 2] = -20 - Math.random() * 90;
    const mix = Math.random();
    if (mix > 0.75) {
      particleColors[i * 3] = 1;
      particleColors[i * 3 + 1] = 0.6;
      particleColors[i * 3 + 2] = 0.3;
    } else {
      particleColors[i * 3] = 0.2;
      particleColors[i * 3 + 1] = 0.7;
      particleColors[i * 3 + 2] = 1;
    }
  }
  const particlesGeometry = new THREE.BufferGeometry();
  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particlesGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
  const particles = new THREE.Points(
    particlesGeometry,
    new THREE.PointsMaterial({ size: 0.05, transparent: true, opacity: 0.95, vertexColors: true, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  scene.add(particles);

  const clock = new THREE.Clock();
  const introDuration = reduceMotion ? 2.2 : 9.4;
  let terminalStep = 0;
  let lastTerminalTime = 0;

  const setPhase = (phase) => {
    introScene.dataset.phase = phase;
  };

  const revealTerminalLine = (index) => {
    if (terminalLines[index]) {
      terminalLines[index].classList.add('is-visible');
    }
  };

  const finishIntro = () => {
    if (introComplete) return;
    introComplete = true;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    if (skipTimer) clearTimeout(skipTimer);
    if (autoTimer) clearTimeout(autoTimer);

    introScene.classList.add('is-complete');
    pageShell.classList.add('is-revealed');
    document.body.classList.add('intro-complete');
    skipButton.classList.remove('is-visible');
    pageShell.style.opacity = '1';
    pageShell.style.transform = 'translateY(0)';
    setTimeout(() => {
      introScene.style.display = 'none';
      introScene.setAttribute('aria-hidden', 'true');
    }, 750);
  };

  const animate = () => {
    const elapsed = clock.getElapsedTime();
    const progress = Math.min(1, elapsed / introDuration);
    const eased = 1 - Math.pow(1 - progress, 3);

    const phase = progress < 0.16 ? 'boot' : progress < 0.34 ? 'core' : progress < 0.62 ? 'flight' : progress < 0.84 ? 'logo' : 'hero';
    setPhase(phase);

    if (elapsed - lastTerminalTime > 0.8 && terminalStep < terminalLines.length) {
      revealTerminalLine(terminalStep);
      terminalStep += 1;
      lastTerminalTime = elapsed;
    }

    if (!reduceMotion) {
      sceneGroup.rotation.y = elapsed * 0.08;
      sceneGroup.position.z = Math.sin(elapsed * 0.6) * 0.06;
      camera.position.x = Math.sin(elapsed * 0.28) * 0.16 * (1 - eased * 0.45);
      camera.position.y = Math.sin(elapsed * 0.2) * 0.14 * (1 - eased * 0.45);
    }

    if (phase === 'boot') {
      camera.position.z = 5.2 - eased * 0.2;
      camera.lookAt(0, 0, -4);
      coreSphere.scale.setScalar(0.95 + Math.sin(elapsed * 3.2) * 0.02);
      coreGlow.material.opacity = 0.08 + Math.sin(elapsed * 2.3) * 0.04;
    } else if (phase === 'core') {
      const coreProgress = (progress - 0.16) / 0.18;
      coreSphere.scale.setScalar(0.95 + coreProgress * 1.35);
      coreGlow.scale.setScalar(1 + coreProgress * 0.7);
      coreGlow.material.opacity = 0.14 + coreProgress * 0.16;
      camera.position.z = 4.8 - coreProgress * 0.2;
      camera.lookAt(0, 0, -6 + coreProgress * 3);
    } else if (phase === 'flight') {
      const flightProgress = (progress - 0.34) / 0.28;
      camera.position.z = 4.6 - flightProgress * 8.2;
      camera.position.x = Math.sin(elapsed * 0.7) * 0.35;
      camera.position.y = Math.sin(elapsed * 0.5) * 0.22;
      camera.lookAt(0, 0, -30 + flightProgress * 26);
      ringGroup.rotation.y = elapsed * 0.35;
      rings.forEach((ring, index) => {
        ring.position.z = -18 - index * 1.35 + elapsed * 3.2;
        ring.rotation.z = elapsed * (0.08 + index * 0.0007);
      });
      streaks.forEach((streak) => {
        streak.position.z += streak.userData.speed * 1.8;
        if (streak.position.z > 8) {
          streak.position.z = -70 - Math.random() * 20;
        }
      });
    } else if (phase === 'logo') {
      const logoProgress = (progress - 0.62) / 0.22;
      camera.position.z = -3.6 + logoProgress * 2.7;
      camera.position.x = Math.sin(elapsed * 0.6) * 0.08;
      camera.position.y = Math.sin(elapsed * 0.45) * 0.08;
      camera.lookAt(0, 0, -10 + logoProgress * 5);
      particles.rotation.z = elapsed * 0.05;
      particles.rotation.y = elapsed * 0.03;
      logoText.style.opacity = String(Math.min(1, 0.2 + logoProgress * 1.2));
      logoText.style.transform = `translate3d(0, ${Math.sin(elapsed * 1.8) * 6}px, 0) scale(${1 + logoProgress * 0.04})`;
    } else {
      camera.position.z = -0.9 + eased * 0.4;
      camera.position.x = 0;
      camera.position.y = 0;
      camera.lookAt(0, 0, -2);
      logoText.style.opacity = '1';
      logoText.style.transform = 'translate3d(0, 0, 0) scale(1)';
    }

    pointLight.intensity = 10 + Math.sin(elapsed * 2.4) * 6;
    composer.render();

    if (!introComplete && progress < 1) {
      animationFrameId = requestAnimationFrame(animate);
    }
  };

  const startIntro = () => {
    if (reduceMotion) {
      finishIntro();
      return;
    }

    introScene.classList.add('is-visible');
    skipTimer = setTimeout(() => skipButton.classList.add('is-visible'), 3000);
    autoTimer = setTimeout(finishIntro, 9500);
    animationFrameId = requestAnimationFrame(animate);
  };

  skipButton.addEventListener('click', finishIntro);
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  if (document.readyState === 'complete') {
    setTimeout(startIntro, 700);
  } else {
    window.addEventListener('load', () => setTimeout(startIntro, 700), { once: true });
  }
});
