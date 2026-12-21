(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const year = String(new Date().getFullYear());
  document.getElementById("year").textContent = year;
  document.getElementById("footer-year").textContent = year;

  const hero = document.querySelector(".hero");
  const canvas = document.getElementById("snow");
  const ctx = canvas.getContext("2d");
  const starLayer = document.querySelector(".stars");
  const flakes = [];
  let width = 0;
  let height = 0;
  let looping = false;

  for (let i = 0; i < 48; i += 1) {
    const star = document.createElement("span");
    const size = Math.random() * 2.2 + 1;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 62}%`;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.animationDelay = `${Math.random() * 3}s`;
    starLayer.appendChild(star);
  }

  function spawn(anywhere) {
    return {
      x: Math.random(),
      y: anywhere ? Math.random() : -0.04,
      r: Math.random() * 2.1 + 0.7,
      s: Math.random() * 0.55 + 0.25,
      drift: Math.random() * 0.35 + 0.08,
      phase: Math.random() * Math.PI * 2,
      a: Math.random() * 0.45 + 0.35,
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = hero.clientWidth;
    height = hero.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function fillFlakes() {
    const count = reduceMotion ? 26 : Math.round(Math.min(100, Math.max(42, width / 16)));
    while (flakes.length < count) flakes.push(spawn(true));
    flakes.length = count;
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      if (!reduceMotion) {
        flake.y += flake.s * 0.0034;
        flake.x += Math.sin(time / 900 + flake.phase) * flake.drift * 0.0022;
        if (flake.y > 1.04) Object.assign(flake, spawn(false));
        if (flake.x < -0.05) flake.x = 1.05;
        if (flake.x > 1.05) flake.x = -0.05;
      }
      ctx.fillStyle = `rgba(255,255,255,${flake.a})`;
      ctx.beginPath();
      ctx.arc(flake.x * width, flake.y * height, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(time) {
    if (document.hidden) {
      looping = false;
      return;
    }
    draw(time);
    requestAnimationFrame(loop);
  }

  function start() {
    if (looping) return;
    looping = true;
    requestAnimationFrame(loop);
  }

  resize();
  fillFlakes();
  if (reduceMotion) draw(0);
  else start();

  new ResizeObserver(() => {
    resize();
    fillFlakes();
  }).observe(hero);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !reduceMotion) start();
  });

  const daysEl = document.getElementById("dd");
  const hoursEl = document.getElementById("hh");
  const minsEl = document.getElementById("mm");
  const secsEl = document.getElementById("ss");
  const countEl = document.getElementById("count");
  const captionEl = document.getElementById("count-caption");
  const arrivedEl = document.getElementById("arrived");

  function christmasTarget(now) {
    const thisYear = new Date(now.getFullYear(), 11, 25);
    if (now < thisYear) return { date: thisYear, arrived: false };
    const weekLater = new Date(thisYear.getTime() + 7 * 24 * 60 * 60 * 1000);
    if (now < weekLater) return { date: thisYear, arrived: true };
    return { date: new Date(now.getFullYear() + 1, 11, 25), arrived: false };
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function tick() {
    const now = new Date();
    const { date, arrived } = christmasTarget(now);
    if (arrived) {
      countEl.hidden = true;
      captionEl.hidden = true;
      arrivedEl.hidden = false;
      return;
    }
    const total = Math.max(0, Math.floor((date - now) / 1000));
    daysEl.textContent = pad(Math.floor(total / 86400));
    hoursEl.textContent = pad(Math.floor((total % 86400) / 3600));
    minsEl.textContent = pad(Math.floor((total % 3600) / 60));
    secsEl.textContent = pad(total % 60);
  }

  tick();
  setInterval(tick, 1000);

  const dialog = document.getElementById("letter");
  const openLetter = () => dialog.showModal();
  document.getElementById("open-letter").addEventListener("click", openLetter);
  document.getElementById("seal").addEventListener("click", openLetter);
  document.getElementById("close-letter").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  const gift = document.getElementById("gift");
  const giftHint = document.getElementById("gift-hint");
  const giftNote = document.getElementById("gift-note");
  const colors = ["#e24b4b", "#f2d16b", "#fffaf3", "#7ec8ff", "#2f9a55"];

  function burst(anchor) {
    const rect = anchor.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    for (let i = 0; i < 26; i += 1) {
      const bit = document.createElement("i");
      const angle = Math.random() * Math.PI * 2;
      const dist = 36 + Math.random() * 96;
      bit.className = "confetti";
      bit.style.left = `${x}px`;
      bit.style.top = `${y}px`;
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      bit.style.setProperty("--dy", `${Math.sin(angle) * dist - 24}px`);
      bit.style.setProperty("--r", `${Math.random() * 360}deg`);
      if (i % 3 === 0) bit.style.borderRadius = "50%";
      document.body.appendChild(bit);
      bit.addEventListener("animationend", () => bit.remove());
    }
  }

  gift.addEventListener("click", () => {
    const open = gift.classList.toggle("is-open");
    gift.setAttribute("aria-expanded", String(open));
    giftNote.hidden = !open;
    giftHint.hidden = open;
    if (open && !reduceMotion) burst(gift);
  });

  const moon = document.querySelector(".moon-glow");
  const treeWrap = document.querySelector(".tree-wrap");
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (!reduceMotion && finePointer) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      moon.style.transform = `translate(${x * -18}px, ${y * -10}px)`;
      treeWrap.style.setProperty("--px", `${x * 12}px`);
      treeWrap.style.setProperty("--py", `${y * 6}px`);
    });
    hero.addEventListener("pointerleave", () => {
      moon.style.transform = "";
      treeWrap.style.setProperty("--px", "0px");
      treeWrap.style.setProperty("--py", "0px");
    });
  }
})();
