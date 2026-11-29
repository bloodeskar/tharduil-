const $ = (id) => document.getElementById(id);

const TELEGRAM_USERNAME = "boburbekpazilov";

const PORTFOLIO_DATA = {
  profile: {
    name: "Bo1",
    status: "Открыт к заказам • bo1",
    bio: "Разрабатываю Telegram-ботов, скрипты автоматизации, программы и сайты. Работаю на Python, Java, HTML и CSS.",
    avatar: "avatar.jpg",
    fallbackAvatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Bo1Monster",
  },
  services: [
    {
      title: "Telegram-бот под ключ",
      stack: "Python",
      price: "от 30$",
      description: "Боты для магазинов, заявок, автоответов и уведомлений.",
    },
    {
      title: "Скрипты и автоматизация",
      stack: "Python",
      price: "от 20$",
      description: "Парсеры данных, автоматизация рутины, работа с API и файлами.",
    },
    {
      title: "Приложения и бэкенд",
      stack: "Java",
      price: "от 45$",
      description: "Надёжные программы, алгоритмы, серверная логика и учебные/рабочие проекты на Java.",
    },
    {
      title: "Адаптивный сайт / Лендинг",
      stack: "HTML / CSS",
      price: "от 35$",
      description: "Современная вёрстка с плавными анимациями, адаптацией под телефоны и чистым кодом.",
    },
  ],
};

function showToast(msg) {
  const t = $("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add("hidden"), 3000);
}

function openModal(id) {
  const el = $(id);
  if (el) el.classList.remove("hidden");
}

function closeModal(id) {
  const el = $(id);
  if (el) el.classList.add("hidden");
}

document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.close));
});

/* ================= БУРГЕР-МЕНЮ ================= */
function initBurger() {
  const burgerBtn = $("burgerBtn");
  const navLinks = document.querySelector(".nav-links");
  if (!burgerBtn || !navLinks) return;

  const closeMenu = () => {
    burgerBtn.classList.remove("open");
    navLinks.classList.remove("open");
    burgerBtn.setAttribute("aria-expanded", "false");
  };

  burgerBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    burgerBtn.classList.toggle("open", isOpen);
    burgerBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", closeMenu);
  });
}

/* ================= ИНТРО-ВИДЕО ПРИ ВХОДЕ ================= */
function initIntro() {
  const overlay = $("introOverlay");
  const video = $("introVideo");
  const unmuteBtn = $("unmuteBtn");
  const fallback = $("introFallback");
  if (!overlay) return;

  const closeIntro = () => {
    if (video && typeof video.pause === "function") video.pause();
    overlay.classList.add("fade-out");
    setTimeout(() => overlay.classList.add("hidden"), 600);
  };

  if ($("skipIntroBtn")) $("skipIntroBtn").addEventListener("click", closeIntro);
  if ($("enterSiteBtn")) $("enterSiteBtn").addEventListener("click", closeIntro);

  if (video) {
    video.addEventListener("ended", closeIntro);
    video.addEventListener("error", () => {
      video.classList.add("hidden");
      if (unmuteBtn) unmuteBtn.classList.add("hidden");
      if (fallback) fallback.classList.remove("hidden");
    });

    // на телефонах видео стартует только без звука
    video.muted = true;
    video.play().catch(() => {});
    if (unmuteBtn) unmuteBtn.classList.remove("hidden");

    if (unmuteBtn) {
      unmuteBtn.addEventListener("click", () => {
        video.muted = false;
        video.play().catch(() => {});
        unmuteBtn.classList.add("hidden");
      });
    }
  }
}

/* ================= ОТРИСОВКА ПОРТФОЛИО ================= */
function renderPortfolio() {
  const { profile, services } = PORTFOLIO_DATA;

  if ($("profileName")) $("profileName").textContent = profile.name;
  if ($("profileStatus")) $("profileStatus").textContent = profile.status;
  if ($("profileBio")) $("profileBio").textContent = profile.bio;

  const avatarEl = $("ownerAvatar");
  if (avatarEl) {
    avatarEl.onerror = () => {
      avatarEl.onerror = null;
      avatarEl.src = profile.fallbackAvatar;
    };
    avatarEl.src = profile.avatar;
  }

  const tg = TELEGRAM_USERNAME.replace(/^@/, "");
  const tgBtn = $("telegramBtn");
  if (tgBtn && tg) {
    tgBtn.href = `https://t.me/${encodeURIComponent(tg)}`;
    tgBtn.textContent = `✈ @${tg}`;
  }

  const grid = $("servicesGrid");
  if (grid) {
    grid.innerHTML = services
      .map(
        (s) => `
        <div class="service-card">
          <div>
            <div class="service-meta">
              <span class="service-stack">${s.stack}</span>
              <span class="service-price">${s.price}</span>
            </div>
            <h3>${s.title}</h3>
            <p class="service-desc">${s.description}</p>
          </div>
          <button class="btn-anime btn-sm" type="button" onclick="openOrderFor('${s.title.replace(/'/g, "")}')">⚡ Заказать</button>
        </div>
      `
      )
      .join("");
  }
}

/* ================= ЗАЯВКА В TELEGRAM ================= */
window.openOrderFor = (title) => {
  if ($("orderService")) $("orderService").value = title;
  openModal("orderModal");
};

if ($("openOrderModalBtn")) {
  $("openOrderModalBtn").addEventListener("click", () => window.openOrderFor("Индивидуальный проект"));
}

if ($("orderForm")) {
  $("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const service = ($("orderService")?.value || "Индивидуальный проект").trim();
    const name = ($("orderName")?.value || "").trim();
    const details = ($("orderDetails")?.value || "").trim();

    const message = [
      "Привет! Хочу заказать разработку:",
      `• Услуга: ${service}`,
      name ? `• Имя: ${name}` : "",
      details ? `• Задача: ${details}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const tg = TELEGRAM_USERNAME.replace(/^@/, "");
    const url = `https://t.me/${encodeURIComponent(tg)}?text=${encodeURIComponent(message)}`;

    closeModal("orderModal");
    e.target.reset();
    showToast("Открываю Telegram с готовой заявкой...");
    window.open(url, "_blank", "noopener");
  });
}

/* ================= АНИМАЦИЯ MONSTER: МЕДЛЕННЫЙ ДОЖДЬ, ИСКРЫ, МОЛНИИ, ПЕРСОНАЖ СЛЕВА ================= */
function initBgAnimation() {
  const canvas = $("bgCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const heroWrap = document.querySelector(".hero-character-wrap");
  const lightning = $("lightning");
  const isMobile = window.matchMedia("(max-width: 768px)").matches;

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);
  const mouse = { x: w * 0.5, y: h * 0.4 };
  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;

  let bolts = [];

  window.addEventListener("resize", () => {
    // на телефоне при скролле меняется только высота (адресная строка) — игнорируем
    if (window.innerWidth === w) return;
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    targetX = (e.clientX / w - 0.5) * -18;
    targetY = (e.clientY / h - 0.5) * -12;
  });

  function spawnLightning() {
    if (document.hidden) return;

    if (lightning) {
      lightning.style.opacity = "1";
      setTimeout(() => (lightning.style.opacity = "0"), 90);
      setTimeout(() => {
        lightning.style.opacity = "0.75";
        setTimeout(() => (lightning.style.opacity = "0"), 120);
      }, 160);
    }

    let x = Math.random() * (w * 0.7) + w * 0.1;
    let y = 0;
    const points = [{ x, y }];
    const branch = [];

    while (y < h * (0.55 + Math.random() * 0.3)) {
      x += (Math.random() - 0.48) * 46;
      y += Math.random() * 28 + 16;
      points.push({ x, y });

      if (branch.length === 0 && y > h * 0.2 && Math.random() < 0.45) {
        let bx = x;
        let by = y;
        for (let i = 0; i < 6; i++) {
          bx += (Math.random() - 0.3) * 38;
          by += Math.random() * 24 + 12;
          branch.push({ x: bx, y: by });
        }
      }
    }

    bolts.push({ points, branch, alpha: 1 });
  }

  setTimeout(spawnLightning, 1800);
  setInterval(() => {
    if (Math.random() < 0.65) spawnLightning();
  }, 4800);

  const drops = Array.from({ length: isMobile ? 28 : 65 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    len: Math.random() * 24 + 16,
    speed: Math.random() * 1.8 + 1.8,
    drift: Math.random() * 0.5 + 0.45,
    alpha: Math.random() * 0.26 + 0.1,
  }));

  const embers = Array.from({ length: isMobile ? 10 : 24 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 2.2 + 1,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -(Math.random() * 0.45 + 0.2),
    alpha: Math.random() * 0.65 + 0.25,
    red: Math.random() < 0.6,
  }));

  function draw() {
    ctx.clearRect(0, 0, w, h);

    if (heroWrap) {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      heroWrap.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
    }

    const glow = ctx.createRadialGradient(mouse.x, mouse.y, 10, mouse.x, mouse.y, 240);
    glow.addColorStop(0, "rgba(217, 43, 56, 0.13)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#b7c4d9";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (const d of drops) {
      d.x -= d.drift;
      d.y += d.speed;
      if (d.y > h) {
        d.y = -25;
        d.x = Math.random() * (w + 120);
      }
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 4, d.y + d.len);
    }
    ctx.globalAlpha = 0.22;
    ctx.stroke();

    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.strokeStyle = "#f4f7ff";
      ctx.shadowColor = "#ff3b4a";
      ctx.shadowBlur = isMobile ? 6 : 18;
      ctx.lineWidth = 2.2;

      ctx.beginPath();
      b.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      if (b.branch.length > 0) {
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        b.branch.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
      }
      ctx.restore();

      b.alpha -= 0.045;
      if (b.alpha <= 0) bolts.splice(i, 1);
    }

    for (const e of embers) {
      e.x += e.vx + Math.sin(e.y * 0.015) * 0.2;
      e.y += e.vy;
      if (e.y < -10) {
        e.y = h + 10;
        e.x = Math.random() * w;
      }
      ctx.globalAlpha = e.alpha;
      ctx.fillStyle = e.red ? "#d92b38" : "#dcd6c8";
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  draw();
}

initBurger();
initIntro();
renderPortfolio();
initBgAnimation();


const navbar = document.querySelector(".navbar");
const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const heroWrapEl = document.querySelector(".hero-character-wrap");
const heroAltImg = $("bgHeroImg2");

window.addEventListener(
  "scroll",
  () => {
    const altReady = heroAltImg && heroAltImg.complete && heroAltImg.naturalWidth > 0;
    heroWrapEl.classList.toggle("alt", altReady && window.scrollY > 300);
  },
  { passive: true }
);
