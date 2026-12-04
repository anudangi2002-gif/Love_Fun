(() => {
  const QUESTIONS = [
    {
      text: "Do You Love Me ?",
      emblem: "💖",
      teases: [
        "Oops, wrong button! Try again 😘",
        "Are you sure? Look at the Yes button 💕",
        "That No button is playing hard to get 😜",
        "My heart only accepts Yes! ❤️",
        "Nice try, sweetheart! 🙈",
      ],
    },
    {
      text: "Will You Marry Me ?",
      emblem: "💍",
      teases: [
        "Whoa, missed! Think about forever together 💖",
        "Even the No button wants you to say Yes! 💘",
        "Can't catch the No button, cutie! 😘",
        "Say Yes and make me the happiest! ✨",
        "Nope, destiny says Yes! 💞",
      ],
    },
  ];

  const HEART_SHAPES = ["❤️", "💖", "💕", "💗", "💓", "💘", "💝", "✨"];
  const BG_HEARTS = ["❤️", "💗", "💖", "💕", "💓", "💞"];

  const mainCard = document.getElementById("mainCard");
  const questionView = document.getElementById("questionView");
  const congratsView = document.getElementById("congratsView");
  const questionText = document.getElementById("questionText");
  const teaseMessage = document.getElementById("teaseMessage");
  const pulseHeart = document.querySelector(".pulse-heart");
  const buttonGroup = document.getElementById("buttonGroup");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const replayBtn = document.getElementById("replayBtn");
  const floatingHearts = document.getElementById("floatingHearts");
  const sprinkleLayer = document.getElementById("sprinkleLayer");

  let stepIndex = 0;
  let noClickCount = 0;
  let bgIntervalId = null;

  function getViewportSize() {
    const vv = window.visualViewport;
    return {
      width: vv ? vv.width : window.innerWidth,
      height: vv ? vv.height : window.innerHeight,
    };
  }

  // Spawn heart sprinkles at (x, y) on click
  function spawnHeartSprinkles(x, y, count = 12) {
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const heart = document.createElement("span");
      heart.className = "sprinkle-heart";
      heart.textContent =
        HEART_SHAPES[Math.floor(Math.random() * HEART_SHAPES.length)];

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const distance = 45 + Math.random() * 85;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance - 24;
      const rot = (Math.random() - 0.5) * 90;
      const scale = 0.85 + Math.random() * 0.75;
      const dur = 680 + Math.random() * 420;
      const fontSize = 14 + Math.random() * 14;

      heart.style.left = `${x}px`;
      heart.style.top = `${y}px`;
      heart.style.fontSize = `${fontSize}px`;
      heart.style.setProperty("--tx", `${tx.toFixed(1)}px`);
      heart.style.setProperty("--ty", `${ty.toFixed(1)}px`);
      heart.style.setProperty("--rot", `${rot.toFixed(1)}deg`);
      heart.style.setProperty("--scale", scale.toFixed(2));
      heart.style.setProperty("--dur", `${Math.round(dur)}ms`);

      heart.addEventListener("animationend", () => heart.remove(), {
        once: true,
      });

      fragment.appendChild(heart);
    }

    sprinkleLayer.appendChild(fragment);
  }

  // Global click sprinkle handler
  function setupClickSprinkles() {
    document.addEventListener("click", (e) => {
      let x = e.clientX;
      let y = e.clientY;

      // Support keyboard activation (Enter/Space on focused button)
      if (x === 0 && y === 0 && e.target instanceof Element) {
        const rect = e.target.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }

      spawnHeartSprinkles(x, y, 12);
    });
  }

  // Continuous floating background hearts
  function createFloatingHeart(prewarm = false) {
    const heart = document.createElement("span");
    heart.className = "bg-heart";
    heart.textContent =
      BG_HEARTS[Math.floor(Math.random() * BG_HEARTS.length)];

    const size = 14 + Math.random() * 24;
    const left = Math.random() * 100;
    const duration = 7 + Math.random() * 8;
    const sway = (Math.random() - 0.5) * 90;
    const opacity = 0.25 + Math.random() * 0.45;
    const delay = prewarm ? -Math.random() * duration : 0;

    heart.style.left = `${left}%`;
    heart.style.fontSize = `${size}px`;
    heart.style.animationDuration = `${duration}s`;
    heart.style.animationDelay = `${delay}s`;
    heart.style.setProperty("--sway", `${sway.toFixed(1)}px`);
    heart.style.setProperty("--heart-opacity", opacity.toFixed(2));

    floatingHearts.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, (duration + 1) * 1000);
  }

  function startLoveBackground() {
    const { width } = getViewportSize();
    const initialCount = width < 600 ? 12 : 20;
    const spawnMs = width < 600 ? 650 : 480;

    for (let i = 0; i < initialCount; i++) {
      createFloatingHeart(true);
    }
    bgIntervalId = setInterval(() => {
      createFloatingHeart(false);
    }, spawnMs);
  }

  // Reset No button back into the card button group
  function resetNoButton() {
    noBtn.classList.remove("is-roaming");
    noBtn.style.left = "";
    noBtn.style.top = "";
    if (noBtn.parentElement !== buttonGroup) {
      buttonGroup.appendChild(noBtn);
    }
    noClickCount = 0;
  }

  // Move No button to a random safe position in the viewport when clicked
  function moveNoButton() {
    const btnRect = noBtn.getBoundingClientRect();
    const yesRect = yesBtn.getBoundingClientRect();
    const { width: vw, height: vh } = getViewportSize();
    const pad = vw < 480 ? 12 : 18;
    const minDistance = Math.min(85, Math.max(48, vw * 0.18));

    const maxX = Math.max(pad, vw - btnRect.width - pad);
    const maxY = Math.max(pad, vh - btnRect.height - pad);

    // Move to body so card backdrop-filter/transform never traps fixed positioning
    if (!noBtn.classList.contains("is-roaming")) {
      document.body.appendChild(noBtn);
      noBtn.style.left = `${btnRect.left}px`;
      noBtn.style.top = `${btnRect.top}px`;
      noBtn.classList.add("is-roaming");
      void noBtn.offsetWidth;
    }

    let nextX = pad;
    let nextY = pad;

    for (let attempt = 0; attempt < 30; attempt++) {
      const candidateX = pad + Math.random() * (maxX - pad);
      const candidateY = pad + Math.random() * (maxY - pad);

      const movedEnough =
        Math.hypot(candidateX - btnRect.left, candidateY - btnRect.top) >
        minDistance;

      const overlapsYes =
        candidateX < yesRect.right + 14 &&
        candidateX + btnRect.width > yesRect.left - 14 &&
        candidateY < yesRect.bottom + 14 &&
        candidateY + btnRect.height > yesRect.top - 14;

      nextX = candidateX;
      nextY = candidateY;

      if (movedEnough && !overlapsYes) {
        break;
      }
    }

    noBtn.style.left = `${Math.round(nextX)}px`;
    noBtn.style.top = `${Math.round(nextY)}px`;

    const teases = QUESTIONS[stepIndex].teases;
    teaseMessage.textContent = teases[noClickCount % teases.length];
    noClickCount += 1;
  }

  function triggerCardAnimation() {
    mainCard.classList.remove("transitioning");
    void mainCard.offsetWidth;
    mainCard.classList.add("transitioning");
  }

  function showQuestionStep(index) {
    stepIndex = index;
    const current = QUESTIONS[stepIndex];

    document.body.classList.remove("celebrating");
    congratsView.hidden = true;
    questionView.hidden = false;

    questionText.textContent = current.text;
    pulseHeart.textContent = current.emblem;
    teaseMessage.textContent = "";
    resetNoButton();
    triggerCardAnimation();
  }

  function showCelebration() {
    resetNoButton();
    questionView.hidden = true;
    congratsView.hidden = false;
    document.body.classList.add("celebrating");
    triggerCardAnimation();

    // Multi-burst celebratory heart sprinkles scaled to viewport
    const { width: vw, height: vh } = getViewportSize();
    const cx = vw / 2;
    const cy = vh / 2;
    const spreadX = Math.min(120, vw * 0.28);
    const spreadY = Math.min(90, vh * 0.16);
    spawnHeartSprinkles(cx, cy, 24);
    setTimeout(() => spawnHeartSprinkles(cx - spreadX, cy - spreadY, 16), 220);
    setTimeout(() => spawnHeartSprinkles(cx + spreadX, cy - spreadY, 16), 380);
    setTimeout(() => spawnHeartSprinkles(cx, cy - spreadY * 1.4, 18), 550);
  }

  noBtn.addEventListener("click", () => {
    moveNoButton();
  });

  yesBtn.addEventListener("click", () => {
    if (stepIndex < QUESTIONS.length - 1) {
      showQuestionStep(stepIndex + 1);
    } else {
      showCelebration();
    }
  });

  replayBtn.addEventListener("click", () => {
    showQuestionStep(0);
  });

  function clampRoamingButton() {
    if (!noBtn.classList.contains("is-roaming")) return;
    const rect = noBtn.getBoundingClientRect();
    const { width: vw, height: vh } = getViewportSize();
    const pad = vw < 480 ? 12 : 16;
    const clampedX = Math.min(
      Math.max(pad, rect.left),
      Math.max(pad, vw - rect.width - pad)
    );
    const clampedY = Math.min(
      Math.max(pad, rect.top),
      Math.max(pad, vh - rect.height - pad)
    );
    noBtn.style.left = `${Math.round(clampedX)}px`;
    noBtn.style.top = `${Math.round(clampedY)}px`;
  }

  window.addEventListener("resize", clampRoamingButton);
  window.addEventListener("orientationchange", () => {
    setTimeout(clampRoamingButton, 120);
  });

  // Initialize
  setupClickSprinkles();
  startLoveBackground();
  showQuestionStep(0);

  window.addEventListener("beforeunload", () => {
    if (bgIntervalId) clearInterval(bgIntervalId);
  });
})();
