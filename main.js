import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { AfterimagePass } from "three/addons/postprocessing/AfterimagePass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { PROJECTS } from "./projects.js";

/* ============================================================================
   1. TUNING, SENSITIVITY & SUBTLE BACKGROUND MUSIC
   ============================================================================ */
// Optional: set to "./assets/ambient.mp3" to play your own subtle loop instead of the built-in synth
const BG_MUSIC_URL = null;

const SETTINGS = {
  baseFov: 68,
  introStartFov: 102,
  maxSpeedFovBoost: 8.5,

  dragSensitivityX: 0.0085,
  dragSensitivityY: 0.0032,
  wheelSensitivity: 0.0035,
  rotDamping: 0.115,

  parallaxYaw: 0.34,
  parallaxPitch: 0.22,
  parallaxMoveX: 0.9,
  parallaxMoveY: 0.55,
  parallaxDamping: 0.095,

  idleDriftSpeed: 0.00075,
  hoverPullDistance: 1.25
};

/* ============================================================================
   2. PLACEHOLDER ARTWORK GENERATOR, DUST SPRITE & SUBTLE BACKGROUND MUSIC
   ============================================================================ */
function createProceduralTexture(palette, seed = 1, label = "") {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 500;
  const ctx = canvas.getContext("2d");

  const [c0, c1, c2] = palette;
  const grad = ctx.createRadialGradient(
    canvas.width * (0.3 + ((seed * 37) % 40) / 100),
    canvas.height * (0.25 + ((seed * 53) % 50) / 100),
    40,
    canvas.width * 0.5,
    canvas.height * 0.5,
    540
  );
  grad.addColorStop(0, c2);
  grad.addColorStop(0.45, c1);
  grad.addColorStop(1, c0);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Abstract design shapes & lighting accents
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const x = ((seed * 97 + i * 131) % 740) + 30;
    const y = ((seed * 61 + i * 89) % 420) + 40;
    const r = 50 + ((seed * 19 + i * 43) % 150);
    ctx.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.32)" : "rgba(255,255,255,0.07)";
    ctx.beginPath();
    if ((seed + i) % 3 === 0) {
      ctx.arc(x, y, r, 0, Math.PI * 2);
    } else {
      ctx.rect(x - r * 0.7, y - r * 0.5, r * 1.4, r);
    }
    ctx.fill();
  }

  if (label) {
    ctx.fillStyle = "rgba(255,255,255,0.32)";
    ctx.font = "500 13px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(label, canvas.width - 24, canvas.height - 22);
  }

  const vig = ctx.createRadialGradient(400, 250, 140, 400, 250, 480);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.68)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  return { texture, dataUrl: canvas.toDataURL("image/jpeg", 0.88) };
}

function createDustSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255, 250, 240, 0.9)");
  g.addColorStop(0.35, "rgba(255, 250, 240, 0.25)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class SubtleBackgroundMusic {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.audioEl = null;
    this.isMuted = true;
    this.started = false;
  }

  init(startUnmuted = true) {
    if (BG_MUSIC_URL) {
      if (!this.audioEl) {
        this.audioEl = new Audio(BG_MUSIC_URL);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.22;
      }
      this.started = true;
      this.setMuted(!startUnmuted);
      return;
    }

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);

      // Soft ambient chord pad
      const freqs = [73.42, 110.0, 174.61];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.value = f;

        filter.type = "lowpass";
        filter.frequency.value = 280 + idx * 100;

        g.gain.value = idx === 0 ? 0.11 : 0.035;
        osc.connect(filter);
        filter.connect(g);
        g.connect(this.master);
        osc.start();
      });
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    this.started = true;
    this.setMuted(!startUnmuted);
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (this.audioEl) {
      this.audioEl.muted = muted;
      if (!muted) this.audioEl.play().catch(() => {});
      return;
    }
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.linearRampToValueAtTime(muted ? 0 : 0.22, now + 0.6);
  }

  toggle() {
    if (!this.started) {
      this.init(true);
      return false;
    }
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }
}

const bgMusic = new SubtleBackgroundMusic();

/* ============================================================================
   3. THREE.JS 3D CYLINDER UNIVERSE, PARTICLES & CAMERA POV
   ============================================================================ */
const container = document.getElementById("canvas-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x000000, 0.075);

const camera = new THREE.PerspectiveCamera(
  SETTINGS.introStartFov,
  window.innerWidth / window.innerHeight,
  0.1,
  65
);
camera.rotation.order = "YXZ";
camera.position.set(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const afterimagePass = new AfterimagePass(0);
composer.addPass(afterimagePass);
composer.addPass(new OutputPass());

const universeGroup = new THREE.Group();
scene.add(universeGroup);

// Floating atmospheric dust motes
const particleCount = 360;
const particlePositions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 3.5 + Math.random() * 14.5;
  particlePositions[i * 3] = Math.sin(angle) * radius;
  particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
  particlePositions[i * 3 + 2] = Math.cos(angle) * radius;
}
const particleGeom = new THREE.BufferGeometry();
particleGeom.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
const particleMat = new THREE.PointsMaterial({
  size: 0.09,
  map: createDustSprite(),
  transparent: true,
  opacity: 0.35,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const dustParticles = new THREE.Points(particleGeom, particleMat);
universeGroup.add(dustParticles);

// Build Artwork Lookup & Cylindrical Field
const textureLoader = new THREE.TextureLoader();
const cardMeshes = [];
const projectGalleryMap = new Map();

PROJECTS.forEach((proj, pIdx) => {
  const items = proj.images.map((imgPath, iIdx) => {
    const palette = proj.palettes[iIdx % proj.palettes.length];
    const seed = pIdx * 10 + iIdx + 1;
    const { texture, dataUrl } = createProceduralTexture(
      palette,
      seed,
      `${proj.title} // 0${iIdx + 1}`
    );
    return {
      project: proj,
      imgPath,
      fallbackTex: texture,
      fallbackUrl: dataUrl,
      src: imgPath || dataUrl,
      seed
    };
  });
  projectGalleryMap.set(proj.id, items);
});

const rawCards = [];
for (let pass = 0; pass < 2; pass++) {
  PROJECTS.forEach((proj) => {
    const items = projectGalleryMap.get(proj.id);
    items.forEach((entry, idx) => {
      rawCards.push({
        ...entry,
        shuffleKey: (pass * 41 + entry.seed * 73 + idx * 13) % 47
      });
    });
  });
}

rawCards.sort((a, b) => a.shuffleKey - b.shuffleKey);

const totalCards = rawCards.length;
const aspectVariants = [
  [2.75, 1.55],
  [2.15, 1.6],
  [1.55, 1.9],
  [2.45, 1.38]
];

rawCards.forEach((item, index) => {
  const [baseW, baseH] = aspectVariants[index % aspectVariants.length];
  const scaleJitter = 0.78 + ((index * 17) % 10) * 0.05;
  const geom = new THREE.PlaneGeometry(baseW * scaleJitter, baseH * scaleJitter);

  const mat = new THREE.MeshBasicMaterial({
    map: item.fallbackTex,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide
  });

  if (item.imgPath) {
    textureLoader.load(
      item.imgPath,
      (loadedTex) => {
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        mat.map = loadedTex;
        mat.needsUpdate = true;
      },
      undefined,
      () => {
        // Keeps procedural fallback texture if image file isn't found
      }
    );
  }

  const mesh = new THREE.Mesh(geom, mat);

  const theta = (index / totalCards) * Math.PI * 2 + ((index % 3) - 1) * 0.06;
  const radius = 7.2 + (index % 5) * 1.95;
  const y = (((index * 7) % 13) - 6) * 0.88;

  const basePos = new THREE.Vector3(Math.sin(theta) * radius, y, Math.cos(theta) * radius);
  const inwardDir = new THREE.Vector3(-Math.sin(theta), 0, -Math.cos(theta));

  mesh.position.copy(basePos);
  mesh.lookAt(0, y, 0);

  mesh.userData = {
    project: item.project,
    basePos,
    inwardDir,
    floatPhase: index * 0.75,
    targetOpacity: 0.8,
    currentOpacity: 0.8,
    targetScale: 1,
    currentScale: 1,
    targetPull: 0,
    currentPull: 0
  };

  universeGroup.add(mesh);
  cardMeshes.push(mesh);
});

/* ============================================================================
   4. CAMERA INTERACTION, SENSITIVITY, INERTIA & RAYCASTING
   ============================================================================ */
let isExperienceActive = false;
let isOverlayOpen = false;
let lastPointerType = "mouse";

function getBaseFov() {
  return window.innerWidth < window.innerHeight ? 86 : SETTINGS.baseFov;
}

let targetRotationY = 0;
let currentRotationY = 0;
let rotVelocity = 0;

let dragVerticalOffset = 0;
let currentVerticalOffset = 0;

let targetFov = SETTINGS.introStartFov;
let currentFov = SETTINGS.introStartFov;

const mouseNDC = new THREE.Vector2(99, 99);
let parallaxTargetX = 0;
let parallaxTargetY = 0;
let parallaxCurrentX = 0;
let parallaxCurrentY = 0;

let posTargetX = 0;
let posTargetY = 0;
let posCurrentX = 0;
let posCurrentY = 0;

let currentRollZ = 0;

let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let dragMoved = false;

let hoveredProject = null;

const raycaster = new THREE.Raycaster();
const cursorEl = document.getElementById("custom-cursor");
const centerIdleEl = document.getElementById("center-idle");
const centerProjectEl = document.getElementById("center-project");
const hudProjectTitle = document.getElementById("hud-project-title");
const hudProjectDesc = document.getElementById("hud-project-desc");

const keysPressed = { left: false, right: false };

window.addEventListener("pointermove", (e) => {
  lastPointerType = e.pointerType || "mouse";

  cursorEl.style.left = `${e.clientX}px`;
  cursorEl.style.top = `${e.clientY}px`;

  mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;

  parallaxTargetX = mouseNDC.y * SETTINGS.parallaxPitch;
  parallaxTargetY = -mouseNDC.x * SETTINGS.parallaxYaw;

  posTargetX = mouseNDC.x * SETTINGS.parallaxMoveX;
  posTargetY = mouseNDC.y * SETTINGS.parallaxMoveY;

  if (isDragging && isExperienceActive && !isOverlayOpen) {
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;

    targetRotationY += dx * SETTINGS.dragSensitivityX;
    dragVerticalOffset = THREE.MathUtils.clamp(
      dragVerticalOffset + dy * SETTINGS.dragSensitivityY,
      -0.35,
      0.35
    );

    dragStartX = e.clientX;
    dragStartY = e.clientY;
  }
});

window.addEventListener("pointerdown", (e) => {
  lastPointerType = e.pointerType || "mouse";
  if (!isExperienceActive || isOverlayOpen) return;
  if (e.target.closest("button, nav")) return;
  isDragging = true;
  dragMoved = false;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
});

window.addEventListener("pointerup", () => {
  isDragging = false;
  if (lastPointerType === "touch") {
    parallaxTargetX = 0;
    parallaxTargetY = 0;
    posTargetX = 0;
    posTargetY = 0;
  }
});

window.addEventListener(
  "wheel",
  (e) => {
    if (!isExperienceActive || isOverlayOpen) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetRotationY += delta * SETTINGS.wheelSensitivity;
  },
  { passive: true }
);

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysPressed.left = true;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysPressed.right = true;

  if (e.key === "Escape") {
    if (!videoModal.classList.contains("hidden")) {
      closeLightbox();
    } else if (isOverlayOpen) {
      closeAllPages();
    }
  }
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysPressed.left = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysPressed.right = false;
});

window.addEventListener("click", (e) => {
  if (!isExperienceActive || isOverlayOpen || dragMoved) return;
  if (e.target.closest("button, nav")) return;

  // Raycast at exact click/tap coordinates so phone taps always open the tapped card
  mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  camera.updateMatrixWorld();
  raycaster.setFromCamera(mouseNDC, camera);
  const hits = raycaster.intersectObjects(cardMeshes, false);

  if (hits.length > 0) {
    openProjectDetail(hits[0].object.userData.project);
  }
});

function updateHoverState() {
  if (!isExperienceActive || isOverlayOpen || lastPointerType === "touch") {
    if (hoveredProject) {
      hoveredProject = null;
      centerProjectEl.classList.add("hidden");
      centerIdleEl.classList.remove("hidden");
    }
    cursorEl.classList.remove("project-hover", "hovering");
    return;
  }

  camera.updateMatrixWorld();
  raycaster.setFromCamera(mouseNDC, camera);
  const hits = raycaster.intersectObjects(cardMeshes, false);

  const hitProject = hits.length > 0 ? hits[0].object.userData.project : null;

  if (hitProject !== hoveredProject) {
    hoveredProject = hitProject;

    if (hoveredProject) {
      cursorEl.classList.add("project-hover", "hovering");
      centerIdleEl.classList.add("hidden");
      hudProjectTitle.textContent = hoveredProject.title;
      hudProjectDesc.textContent = hoveredProject.description;
      centerProjectEl.classList.remove("hidden");
    } else {
      cursorEl.classList.remove("project-hover", "hovering");
      centerProjectEl.classList.add("hidden");
      centerIdleEl.classList.remove("hidden");
    }
  }
}

document.addEventListener("mouseover", (e) => {
  if (e.target.closest("button, [role='button'], #detail-media-img")) {
    cursorEl.classList.add("hovering");
  }
});
document.addEventListener("mouseout", (e) => {
  if (e.target.closest("button, [role='button'], #detail-media-img") && !hoveredProject) {
    cursorEl.classList.remove("hovering");
  }
});

/* ============================================================================
   5. INTRO -> WELCOME -> 3D UNIVERSE FLOW
   ============================================================================ */
const introOverlay = document.getElementById("intro-overlay");
const welcomeOverlay = document.getElementById("welcome-overlay");
const welcomeProgressBar = document.getElementById("welcome-progress-bar");
const hudEl = document.getElementById("hud");
const muteBtn = document.getElementById("mute-btn");
const muteIconOn = document.getElementById("mute-icon-on");
const muteIconOff = document.getElementById("mute-icon-off");

function syncMuteIcon(muted) {
  muteIconOn.classList.toggle("hidden", muted);
  muteIconOff.classList.toggle("hidden", !muted);
}

function enterExperience(withSound) {
  bgMusic.init(withSound);
  syncMuteIcon(!withSound);

  introOverlay.classList.add("hidden");
  welcomeOverlay.classList.remove("hidden");
  muteBtn.classList.remove("hidden");

  requestAnimationFrame(() => {
    welcomeProgressBar.style.width = "100%";
  });

  targetRotationY = 0.85;
  targetFov = getBaseFov();

  setTimeout(() => {
    welcomeOverlay.classList.add("hidden");
    hudEl.classList.remove("hidden");
    isExperienceActive = true;
  }, 2200);
}

document.getElementById("enter-sound-area").addEventListener("click", () => enterExperience(true));
document.getElementById("enter-silent-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  enterExperience(false);
});

muteBtn.addEventListener("click", () => {
  const muted = bgMusic.toggle();
  syncMuteIcon(muted);
});

/* ============================================================================
   6. OVERLAYS: INDEX VIEW, PROJECT DETAIL GALLERY, LIGHTBOX, ABOUT, CONTACT
   ============================================================================ */
const indexOverlay = document.getElementById("index-overlay");
const indexGrid = document.getElementById("index-grid");
const detailOverlay = document.getElementById("detail-overlay");
const detailGalleryEl = document.getElementById("detail-gallery");
const detailMediaImg = document.getElementById("detail-media-img");
const playVideoBtn = document.getElementById("play-video-btn");
const aboutOverlay = document.getElementById("about-overlay");
const contactOverlay = document.getElementById("contact-overlay");
const videoModal = document.getElementById("video-modal");
const videoPlayerContainer = document.getElementById("video-player-container");

let activeProject = null;
let activeImageIndex = 0;

function closeLightbox() {
  videoModal.classList.add("hidden");
  videoPlayerContainer.innerHTML = "";
}

function closeAllPages() {
  closeLightbox();
  [indexOverlay, detailOverlay, aboutOverlay, contactOverlay].forEach((el) =>
    el.classList.add("hidden")
  );
  isOverlayOpen = false;
}

// Build Index Grid
PROJECTS.forEach((proj, idx) => {
  const firstEntry = projectGalleryMap.get(proj.id)[0];
  const card = document.createElement("button");
  card.className = "index-card";
  card.innerHTML = `
    <div class="index-card-img-wrap">
      <img src="${firstEntry.src}" alt="${proj.title}" />
    </div>
    <div class="index-card-meta">
      <span>0${idx + 1} / ${proj.category}</span>
      <span>${proj.year}</span>
    </div>
    <div class="index-card-title">${proj.title}</div>
  `;
  const imgEl = card.querySelector("img");
  imgEl.onerror = () => {
    imgEl.src = firstEntry.fallbackUrl;
  };

  card.addEventListener("click", () => openProjectDetail(proj));
  indexGrid.appendChild(card);
});

function selectDetailArtwork(index) {
  if (!activeProject) return;
  const items = projectGalleryMap.get(activeProject.id);
  activeImageIndex = ((index % items.length) + items.length) % items.length;
  const chosen = items[activeImageIndex];

  detailMediaImg.src = chosen.src;
  detailMediaImg.onerror = () => {
    detailMediaImg.src = chosen.fallbackUrl;
  };

  Array.from(detailGalleryEl.children).forEach((btn, i) => {
    btn.classList.toggle("active", i === activeImageIndex);
  });
}

function openProjectDetail(proj) {
  closeAllPages();
  isOverlayOpen = true;
  activeProject = proj;

  document.getElementById("detail-title").textContent = proj.title;
  document.getElementById("detail-desc").textContent = proj.description;

  const extraEl = document.getElementById("detail-extra-info");
  extraEl.textContent = proj.extraInfo;
  extraEl.classList.add("hidden");

  playVideoBtn.textContent = proj.videoUrl ? "PLAY VIDEO" : "VIEW FULLSCREEN";

  detailGalleryEl.innerHTML = "";
  const items = projectGalleryMap.get(proj.id);
  items.forEach((entry, idx) => {
    const thumbBtn = document.createElement("button");
    thumbBtn.className = "gallery-thumb";
    thumbBtn.innerHTML = `<img src="${entry.src}" alt="${proj.title} frame ${idx + 1}" />`;
    const thumbImg = thumbBtn.querySelector("img");
    thumbImg.onerror = () => {
      thumbImg.src = entry.fallbackUrl;
    };
    thumbBtn.addEventListener("click", () => selectDetailArtwork(idx));
    detailGalleryEl.appendChild(thumbBtn);
  });

  selectDetailArtwork(0);
  detailOverlay.scrollTop = 0;
  detailOverlay.classList.remove("hidden");
}

function openLightbox() {
  if (!activeProject) return;
  if (activeProject.videoUrl) {
    videoPlayerContainer.innerHTML = `<video src="${activeProject.videoUrl}" controls autoplay style="width:100%;height:100%;object-fit:contain;"></video>`;
  } else {
    const items = projectGalleryMap.get(activeProject.id);
    const chosen = items[activeImageIndex];
    videoPlayerContainer.innerHTML = `<img src="${detailMediaImg.src || chosen.fallbackUrl}" alt="${activeProject.title}" style="width:100%;height:100%;object-fit:contain;" />`;
  }
  videoModal.classList.remove("hidden");
}

document.getElementById("detail-more-btn").addEventListener("click", () => {
  document.getElementById("detail-extra-info").classList.toggle("hidden");
});

document.getElementById("detail-badge").addEventListener("click", () => {
  selectDetailArtwork(activeImageIndex + 1);
});

playVideoBtn.addEventListener("click", openLightbox);
detailMediaImg.addEventListener("click", openLightbox);
document.getElementById("close-video-btn").addEventListener("click", closeLightbox);

function openIndex() {
  closeAllPages();
  isOverlayOpen = true;
  indexOverlay.scrollTop = 0;
  indexOverlay.classList.remove("hidden");
}

function openAbout() {
  closeAllPages();
  isOverlayOpen = true;
  aboutOverlay.classList.remove("hidden");
}

function openContact() {
  closeAllPages();
  isOverlayOpen = true;
  contactOverlay.classList.remove("hidden");
}

document.getElementById("center-idle").addEventListener("click", openIndex);
document.getElementById("nav-work").addEventListener("click", openIndex);
document.getElementById("nav-about").addEventListener("click", openAbout);
document.getElementById("nav-contact").addEventListener("click", openContact);

document.querySelectorAll(".js-open-work").forEach((b) => b.addEventListener("click", openIndex));
document.querySelectorAll(".js-open-about").forEach((b) => b.addEventListener("click", openAbout));
document.querySelectorAll(".js-open-contact").forEach((b) => b.addEventListener("click", openContact));

document.getElementById("close-index-btn").addEventListener("click", closeAllPages);
document.getElementById("detail-back-btn").addEventListener("click", openIndex);
document.getElementById("close-about-btn").addEventListener("click", closeAllPages);
document.getElementById("close-contact-btn").addEventListener("click", closeAllPages);

/* ============================================================================
   7. RENDER LOOP
   ============================================================================ */
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  if (isExperienceActive && !isOverlayOpen) {
    if (keysPressed.left) targetRotationY -= 0.032;
    if (keysPressed.right) targetRotationY += 0.032;
  }

  if (isExperienceActive && !isOverlayOpen && !isDragging && !hoveredProject) {
    targetRotationY += SETTINGS.idleDriftSpeed;
  }

  if (!isDragging) {
    dragVerticalOffset *= 0.96;
  }
  currentVerticalOffset += (dragVerticalOffset - currentVerticalOffset) * 0.1;

  const prevRot = currentRotationY;
  currentRotationY += (targetRotationY - currentRotationY) * SETTINGS.rotDamping;
  rotVelocity = currentRotationY - prevRot;
  universeGroup.rotation.y = currentRotationY;

  dustParticles.rotation.y = elapsed * 0.015;

  const speedMag = Math.abs(rotVelocity);
  afterimagePass.uniforms["damp"].value = THREE.MathUtils.clamp(speedMag * 22, 0, 0.78);

  if (isExperienceActive) {
    targetFov =
      getBaseFov() +
      THREE.MathUtils.clamp(speedMag * 180, 0, SETTINGS.maxSpeedFovBoost);
  }
  currentFov += (targetFov - currentFov) * 0.065;
  if (Math.abs(camera.fov - currentFov) > 0.01) {
    camera.fov = currentFov;
    camera.updateProjectionMatrix();
  }

  parallaxCurrentX += (parallaxTargetX + currentVerticalOffset - parallaxCurrentX) * SETTINGS.parallaxDamping;
  parallaxCurrentY += (parallaxTargetY - parallaxCurrentY) * SETTINGS.parallaxDamping;

  posCurrentX += (posTargetX - posCurrentX) * SETTINGS.parallaxDamping;
  posCurrentY += (posTargetY - posCurrentY) * SETTINGS.parallaxDamping;

  const targetRoll = THREE.MathUtils.clamp(-rotVelocity * 1.45, -0.09, 0.09) - mouseNDC.x * 0.025;
  currentRollZ += (targetRoll - currentRollZ) * 0.09;

  camera.position.set(posCurrentX, posCurrentY, 0);
  camera.rotation.set(parallaxCurrentX, parallaxCurrentY, currentRollZ);

  updateHoverState();

  for (let i = 0; i < cardMeshes.length; i++) {
    const mesh = cardMeshes[i];
    const ud = mesh.userData;

    if (hoveredProject) {
      const isMatch = ud.project.id === hoveredProject.id;
      ud.targetOpacity = isMatch ? 1.0 : 0.12;
      ud.targetScale = isMatch ? 1.08 : 0.96;
      ud.targetPull = isMatch ? SETTINGS.hoverPullDistance : -0.35;
    } else {
      ud.targetOpacity = 0.8;
      ud.targetScale = 1.0;
      ud.targetPull = 0;
    }

    ud.currentOpacity += (ud.targetOpacity - ud.currentOpacity) * 0.12;
    ud.currentScale += (ud.targetScale - ud.currentScale) * 0.12;
    ud.currentPull += (ud.targetPull - ud.currentPull) * 0.1;

    mesh.position.set(
      ud.basePos.x + ud.inwardDir.x * ud.currentPull,
      ud.basePos.y + Math.sin(elapsed * 0.7 + ud.floatPhase) * 0.16,
      ud.basePos.z + ud.inwardDir.z * ud.currentPull
    );

    mesh.material.opacity = ud.currentOpacity;
    mesh.scale.setScalar(ud.currentScale);
  }

  composer.render();
}

animate();

/* ============================================================================
   8. RESIZE HANDLER
   ============================================================================ */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  afterimagePass.setSize(window.innerWidth, window.innerHeight);
});