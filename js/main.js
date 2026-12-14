const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".navigation");

menuButton.addEventListener("click", () => {
  const opened = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(opened));
});
navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// Animaciones de entrada al desplazarse.
const revealItems = document.querySelectorAll(
  ".section-top, .project-card, .all-projects, .about-title, .about-text, .contact > *",
);
revealItems.forEach((item) => item.classList.add("reveal"));
const observer = new IntersectionObserver(
  (entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        currentObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);
revealItems.forEach((item) => observer.observe(item));

// Botón volver arriba.
const toTop = document.querySelector(".to-top");
window.addEventListener("scroll", () => {
  toTop.classList.toggle("show", window.scrollY > 450);
});
toTop.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" }),
);
document.querySelector("#year").textContent = new Date().getFullYear();

// Luz que acompaña el cursor. En pantallas táctiles se desactiva.
const cursorGlow = document.querySelector(".cursor-glow");
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.body.classList.add("cursor-active");
  window.addEventListener(
    "pointermove",
    (event) => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    },
    { passive: true },
  );
}

// Tormenta digital: partículas discretas y relámpagos ocasionales.
// Se dibuja en canvas para no depender de imágenes externas.
const canvas = document.querySelector("#storm-canvas");
const ctx = canvas.getContext("2d");
let width = 0;
let height = 0;
let particles = [];
let lightning = [];
let lastStrike = 0;
let flash = 0;
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from(
    { length: Math.min(65, Math.floor(width / 19)) },
    () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.35,
      speed: Math.random() * 0.22 + 0.06,
      alpha: Math.random() * 0.42 + 0.12,
    }),
  );
}
function makeBolt() {
  const startX = Math.random() * width;
  let x = startX;
  let y = -5;
  const points = [{ x, y }];
  const endY = height * (Math.random() * 0.25 + 0.18);
  while (y < endY) {
    x += (Math.random() - 0.5) * 44;
    y += Math.random() * 24 + 9;
    points.push({ x, y });
  }
  lightning = points;
  flash = 0.12;
}
function drawBolt() {
  if (lightning.length < 2) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.beginPath();
  ctx.moveTo(lightning[0].x, lightning[0].y);
  lightning.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.strokeStyle = "rgba(132,196,255,.9)";
  ctx.lineWidth = 1.5;
  ctx.shadowBlur = 18;
  ctx.shadowColor = "#6baeff";
  ctx.stroke();
  ctx.restore();
  lightning = [];
}
function animateStorm(now = 0) {
  ctx.clearRect(0, 0, width, height);
  if (flash > 0) {
    ctx.fillStyle = `rgba(105,155,255,${flash})`;
    ctx.fillRect(0, 0, width, height);
    flash *= 0.72;
    if (flash < 0.008) flash = 0;
  }
  particles.forEach((p) => {
    p.y += p.speed;
    if (p.y > height + 4) {
      p.y = -4;
      p.x = Math.random() * width;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(132,183,255,${p.alpha})`;
    ctx.fill();
  });
  if (!reduceMotion && now - lastStrike > 6500 + Math.random() * 7000) {
    makeBolt();
    lastStrike = now;
  }
  drawBolt();
  if (!reduceMotion) requestAnimationFrame(animateStorm);
}
resizeCanvas();
if (!reduceMotion) requestAnimationFrame(animateStorm);
window.addEventListener("resize", resizeCanvas);

// Los enlaces de proyecto quedan desactivados hasta que agregues una URL real.
document.querySelectorAll("[data-project-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (link.getAttribute("href") === "#") {
      event.preventDefault();
      alert(
        "Este espacio está listo. Cuando tengas el repositorio, reemplaza # por el enlace de GitHub.",
      );
    }
  });
});
