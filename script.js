(function () {
  "use strict";

  const pages = {
    1: document.getElementById("page1"),
    2: document.getElementById("page2"),
    3: document.getElementById("page3"),
    4: document.getElementById("page4")
  };

  let currentPage = 1;
  let isTransitioning = false;

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function goToPage(num) {
    if (isTransitioning || num === currentPage || !pages[num]) return;
    isTransitioning = true;

    const fromEl = pages[currentPage];
    const toEl = pages[num];

    if (currentPage === 4 && typeof p4StopParticles === "function") p4StopParticles();

    fromEl.classList.remove("is-active");

    window.setTimeout(function () {
      fromEl.hidden = true;
      toEl.hidden = false;
      void toEl.offsetWidth; // trigger smooth opacity fade
      toEl.classList.add("is-active");
      window.scrollTo({ top: 0, behavior: "auto" });

      currentPage = num;
      isTransitioning = false;

      if (num === 3) p3OnEnter();
      if (num === 4 && typeof p4OnEnter === "function") p4OnEnter();
    }, 320);
  }

  // Page 1 & Page 2 navigation
  const p1NextBtn = document.getElementById("p1NextBtn");
  const p2NextBtn = document.getElementById("p2NextBtn");
  if (p1NextBtn) p1NextBtn.addEventListener("click", () => goToPage(2));
  if (p2NextBtn) p2NextBtn.addEventListener("click", () => goToPage(3));

  /* =========================================================
     PAGE 3 — SCRAPBOOK, TYPEWRITER, CONFETTI
     ========================================================= */
  const P3_MESSAGE =
    "From childhood memories to the person you are today...\n\n" +
    "Some memories never fade, and some people will always have a special place in our hearts.\n\n" +
    "Here's to all the little moments and beautiful memories.";

  const p3StampCard = document.getElementById("p3StampCard");
  const p3StampSvg = document.getElementById("p3StampSvg");
  const p3MaskBase = document.getElementById("p3MaskBase");
  const p3MaskNotches = document.getElementById("p3MaskNotches");
  const p3PaperFill = document.getElementById("p3PaperFill");
  const p3NoteEl = document.getElementById("p3NoteText");
  const p3NextBtn = document.getElementById("p3NextBtn");
  const p3AmbientLayer = document.getElementById("p3AmbientLayer");
  const p3SwanWrap = document.getElementById("p3SwanWrap");
  const p3Canvas = document.getElementById("p3ConfettiCanvas");
  const p3Ctx = p3Canvas ? p3Canvas.getContext("2d") : null;

  const SVG_NS = "http://www.w3.org/2000/svg";
  let p3Initialized = false;
  let p3TypingTimer = null;
  let p3FinishedTyping = false;
  let p3Particles = [];
  let p3RafId = null;

  function p3DrawStampEdge() {
    // Safely skips dynamic SVG mask drawing when using <img src="images/stamp.svg">
    if (!p3StampCard || !p3StampSvg || !p3MaskBase || !p3MaskNotches || !p3PaperFill || pages[3].hidden) return;

    const rect = p3StampCard.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(120, Math.round(rect.height));
    const isMobile = window.innerWidth <= 720;
    const r = isMobile ? 9 : 13;
    const targetStep = isMobile ? 30 : 40;

    p3StampSvg.setAttribute("viewBox", "0 0 " + w + " " + h);
    p3MaskBase.setAttribute("width", String(w));
    p3MaskBase.setAttribute("height", String(h));
    p3PaperFill.setAttribute("width", String(w));
    p3PaperFill.setAttribute("height", String(h));

    while (p3MaskNotches.firstChild) p3MaskNotches.removeChild(p3MaskNotches.firstChild);

    function addHole(cx, cy) {
      const c = document.createElementNS(SVG_NS, "circle");
      c.setAttribute("cx", cx.toFixed(1));
      c.setAttribute("cy", cy.toFixed(1));
      c.setAttribute("r", String(r));
      p3MaskNotches.appendChild(c);
    }

    const cols = Math.max(4, Math.round(w / targetStep));
    const stepX = w / cols;
    for (let i = 1; i < cols; i++) {
      addHole(i * stepX, 0);
      addHole(i * stepX, h);
    }

    const rows = Math.max(3, Math.round(h / targetStep));
    const stepY = h / rows;
    for (let j = 1; j < rows; j++) {
      addHole(0, j * stepY);
      addHole(w, j * stepY);
    }

    addHole(0, 0);
    addHole(w, 0);
    addHole(0, h);
    addHole(w, h);
  }

  function p3AppendHeart() {
    if (!p3NoteEl || p3NoteEl.querySelector(".note-end-heart")) return;
    const h = document.createElement("span");
    h.className = "note-end-heart";
    h.setAttribute("contenteditable", "false");
    h.setAttribute("aria-hidden", "true");
    h.textContent = "♥";
    p3NoteEl.appendChild(h);
    requestAnimationFrame(() => h.classList.add("is-visible"));
  }

  function p3FinishTyping() {
    if (p3FinishedTyping || !p3NoteEl) return;
    p3FinishedTyping = true;
    if (p3TypingTimer) {
      clearTimeout(p3TypingTimer);
      p3TypingTimer = null;
    }
    p3NoteEl.textContent = P3_MESSAGE;
    p3AppendHeart();
    p3DrawStampEdge();
  }

  function p3RunTypewriter() {
    if (!p3NoteEl) return;
    if (prefersReducedMotion()) {
      p3FinishTyping();
      return;
    }
    const textNode = document.createTextNode("");
    const cursor = document.createElement("span");
    cursor.className = "typing-cursor";
    cursor.setAttribute("aria-hidden", "true");

    p3NoteEl.textContent = "";
    p3NoteEl.appendChild(textNode);
    p3NoteEl.appendChild(cursor);

    let idx = 0;
    function typeNext() {
      if (p3FinishedTyping) return;
      if (idx < P3_MESSAGE.length) {
        const ch = P3_MESSAGE.charAt(idx);
        textNode.data += ch;
        idx += 1;
        const delay = ch === "\n" ? 150 : ch === "." ? 90 : 20;
        p3TypingTimer = setTimeout(typeNext, delay);
      } else {
        p3FinishedTyping = true;
        p3AppendHeart();
        setTimeout(() => cursor.classList.add("hidden"), 600);
      }
    }
    p3TypingTimer = setTimeout(typeNext, 550);
  }

  function p3SeedAmbient() {
    if (!p3AmbientLayer || prefersReducedMotion() || p3AmbientLayer.childElementCount > 0) return;

    const heartColors = ["#f6c4d4", "#e0c3fc", "#f8d7da", "#f7e5b0", "#d8b4f8"];
    [5, 13, 24, 34, 46, 58, 69, 79, 88, 94].forEach(function (leftPct, i) {
      const el = document.createElement("span");
      el.className = "float-heart";
      const size = 13 + (i % 4) * 5;
      el.style.left = leftPct + "%";
      el.style.fontSize = size + "px";
      el.style.setProperty("--heart-color", heartColors[i % heartColors.length]);
      el.style.setProperty("--dur", 11 + (i % 5) * 2.2 + "s");
      el.style.setProperty("--delay", (-(i * 1.4)).toFixed(1) + "s");
      el.style.setProperty("--drift", (i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 8) + "px");
      el.style.setProperty("--max-op", (0.38 + (i % 3) * 0.12).toFixed(2));
      el.innerHTML =
        '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M12 21s-7.2-4.6-9.5-9C.6 8.3 2.5 4.5 6.4 4.5c2.2 0 3.7 1.2 4.6 2.5.9-1.3 2.4-2.5 4.6-2.5 3.9 0 5.8 3.8 3.9 7.5-2.3 4.4-9.5 9-9.5 9z"/></svg>';
      p3AmbientLayer.appendChild(el);
    });

    const sparkCoords = [
      [7, 14], [18, 8], [29, 22], [43, 10], [62, 7],
      [76, 13], [90, 9], [93, 28], [6, 52], [95, 64],
      [11, 84], [48, 88], [73, 91], [86, 82]
    ];
    const sparkColors = ["#f8e7b2", "#fff4d4", "#ebd2ff", "#fad2e1"];
    sparkCoords.forEach(function (pair, i) {
      const s = document.createElement("span");
      s.className = "sparkle-star";
      const size = 10 + (i % 3) * 5;
      s.style.left = pair[0] + "%";
      s.style.top = pair[1] + "%";
      s.style.setProperty("--spark-color", sparkColors[i % sparkColors.length]);
      s.style.setProperty("--dur", 3.4 + (i % 4) * 0.9 + "s");
      s.style.setProperty("--delay", (i * 0.35).toFixed(2) + "s");
      s.style.setProperty("--max-op", (0.55 + (i % 3) * 0.14).toFixed(2));
      s.innerHTML =
        '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M12 2l2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1L12 2z"/></svg>';
      p3AmbientLayer.appendChild(s);
    });
  }

  function p3ResizeCanvas() {
    if (!p3Canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    p3Canvas.width = Math.floor(window.innerWidth * dpr);
    p3Canvas.height = Math.floor(window.innerHeight * dpr);
    p3Canvas.style.width = window.innerWidth + "px";
    p3Canvas.style.height = window.innerHeight + "px";
    if (p3Ctx) p3Ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function p3SpawnBurst(originX, originY, count) {
    if (!p3Ctx || prefersReducedMotion()) return;
    const palette = ["#f6c4d4", "#e0c3fc", "#f8e7b2", "#ffffff", "#d8a7e8", "#f2b5c4"];
    const n = count || 28;
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 4.2;
      p3Particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        size: 5 + Math.random() * 6,
        color: palette[i % palette.length],
        alpha: 0.95,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        kind: i % 3 === 0 ? "heart" : i % 3 === 1 ? "spark" : "confetti",
        life: 0,
        maxLife: 75 + Math.random() * 45
      });
    }
    if (!p3RafId) p3RafId = requestAnimationFrame(p3StepParticles);
  }

  function p3DrawHeart(x, y, size) {
    const s = size * 0.55;
    p3Ctx.beginPath();
    p3Ctx.moveTo(x, y + s * 0.45);
    p3Ctx.bezierCurveTo(x + s, y - s * 0.25, x + s * 1.15, y + s * 0.95, x, y + s * 1.45);
    p3Ctx.bezierCurveTo(x - s * 1.15, y + s * 0.95, x - s, y - s * 0.25, x, y + s * 0.45);
    p3Ctx.fill();
  }

  function p3StepParticles() {
    if (!p3Ctx) { p3RafId = null; return; }
    p3Ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = p3Particles.length - 1; i >= 0; i--) {
      const p = p3Particles[i];
      p.life += 1;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.085;
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);

      p3Ctx.save();
      p3Ctx.globalAlpha = p.alpha;
      p3Ctx.fillStyle = p.color;
      p3Ctx.translate(p.x, p.y);
      p3Ctx.rotate(p.rot);

      if (p.kind === "heart") {
        p3DrawHeart(0, -p.size * 0.5, p.size * 1.15);
      } else if (p.kind === "spark") {
        const r = p.size * 0.65;
        p3Ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = k * (Math.PI / 2);
          p3Ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          p3Ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.32), Math.sin(a + Math.PI / 4) * (r * 0.32));
        }
        p3Ctx.closePath();
        p3Ctx.fill();
      } else {
        p3Ctx.fillRect(-p.size * 0.45, -p.size * 0.22, p.size * 0.9, p.size * 0.44);
      }
      p3Ctx.restore();

      if (p.life >= p.maxLife) p3Particles.splice(i, 1);
    }

    if (p3Particles.length > 0) {
      p3RafId = requestAnimationFrame(p3StepParticles);
    } else {
      p3Ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      p3RafId = null;
    }
  }

  function p3OnEnter() {
    pages[3].classList.add("is-entered");
    p3ResizeCanvas();
    p3DrawStampEdge();

    if (!p3Initialized) {
      p3Initialized = true;
      p3SeedAmbient();
      p3RunTypewriter();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(p3DrawStampEdge);
      }
      if (window.ResizeObserver && p3StampCard) {
        new ResizeObserver(p3DrawStampEdge).observe(p3StampCard);
      }
      setTimeout(() => p3SpawnBurst(window.innerWidth * 0.56, window.innerHeight * 0.32, 32), 1350);
    }
  }

  if (p3NoteEl) {
    p3NoteEl.addEventListener("pointerdown", p3FinishTyping);
    p3NoteEl.addEventListener("focus", p3FinishTyping);
    p3NoteEl.addEventListener("input", p3DrawStampEdge);
  }
  if (p3SwanWrap) {
    p3SwanWrap.addEventListener("click", (e) => p3SpawnBurst(e.clientX, e.clientY, 22));
  }
  if (pages[3]) {
    pages[3].addEventListener("click", (e) => {
      if (e.target === pages[3]) p3SpawnBurst(e.clientX, e.clientY, 16);
    });
  }
  if (p3NextBtn) {
    p3NextBtn.addEventListener("click", function (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      p3SpawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
      setTimeout(() => { window.location.href = "last.html"; }, 180);
    });
  }
/* 4th page */
(function () {
      'use strict';

      // Set this to your Page 1 filename (e.g., 'index.html' or 'page1.html') when hosting all 4 pages together
      var PAGE_ONE_URL = 'index.html';

      var closedView = document.getElementById('closedView');
      var openedView = document.getElementById('openedView');
      var openScrollBtn = document.getElementById('openScrollBtn');
      var tapHintBtn = document.getElementById('tapHintBtn');
      var scrollBodyWrap = document.getElementById('scrollBodyWrap');
      var letterScroller = document.getElementById('letterScroller');
      var scrollCue = document.getElementById('scrollCue');
      var refoldBtn = document.getElementById('refoldBtn');
      var backBtn = document.getElementById('backBtn');
      var toastEl = document.getElementById('toast');

      var isOpened = false;
      var isAnimating = false;
      var toastTimer = null;

      function computeBodyHeight() {
        var vh = window.innerHeight || 720;
        var vw = window.innerWidth || 400;
        // Reserve generous room for top nav, heading, top/bottom rollers, and fold button
        var reserved = vw <= 480 ? 290 : 320;
        var target = vh - reserved;
        var minH = 250;
        var maxH = 440;
        return Math.max(minH, Math.min(maxH, Math.round(target)));
      }

      function updateScrollCue() {
        if (!isOpened) {
          scrollCue.classList.remove('is-shown');
          return;
        }
        var canScroll = letterScroller.scrollHeight > letterScroller.clientHeight + 24;
        var nearTop = letterScroller.scrollTop < 36;
        if (canScroll && nearTop) {
          scrollCue.classList.add('is-shown');
        } else {
          scrollCue.classList.remove('is-shown');
        }
      }

      function openLetter() {
        if (isOpened || isAnimating) return;
        isAnimating = true;

        // Step 1: Gracefully lift and fade the rolled scroll away
        closedView.classList.add('is-hiding');

        window.setTimeout(function () {
          closedView.classList.add('is-hidden');
          openedView.classList.add('is-visible');
          openedView.setAttribute('aria-hidden', 'false');
          letterScroller.scrollTop = 0;

          // Step 2: Reveal the top & bottom rollers together, then unroll the parchment body
          window.requestAnimationFrame(function () {
            openedView.classList.add('is-revealed');

            window.setTimeout(function () {
              scrollBodyWrap.style.height = computeBodyHeight() + 'px';

              // Step 3: Gently fade in the Tamil letter as the scroll finishes opening
              window.setTimeout(function () {
                openedView.classList.add('is-text-ready');
                isOpened = true;
                isAnimating = false;
                updateScrollCue();
                // Allow keyboard users to scroll immediately
                try {
                  letterScroller.focus({ preventScroll: true });
                } catch (e) {
                  // Ignore focus errors in restricted environments
                }
              }, 720);
            }, 140);
          });
        }, 460);
      }

      function refoldLetter() {
        if (!isOpened || isAnimating) return;
        isAnimating = true;
        scrollCue.classList.remove('is-shown');
        openedView.classList.remove('is-text-ready');

        window.setTimeout(function () {
          scrollBodyWrap.style.height = '0px';

          window.setTimeout(function () {
            openedView.classList.remove('is-revealed');

            window.setTimeout(function () {
              openedView.classList.remove('is-visible');
              openedView.setAttribute('aria-hidden', 'true');
              closedView.classList.remove('is-hidden');

              window.requestAnimationFrame(function () {
                closedView.classList.remove('is-hiding');
                isOpened = false;
                isAnimating = false;
              });
            }, 380);
          }, 760);
        }, 280);
      }

      function showToast(message) {
        toastEl.textContent = message;
        toastEl.classList.add('is-shown');
        if (toastTimer) window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
          toastEl.classList.remove('is-shown');
        }, 3000);
      }

      function goBackToPageOne() {
        if (PAGE_ONE_URL) {
          window.location.href = PAGE_ONE_URL;
          return;
        }
        // If embedded in a parent 4-page site, notify it smoothly
        if (window.parent && window.parent !== window) {
          try {
            window.parent.postMessage({ type: 'birthday:navigate', page: 1 }, '*');
          } catch (e) {
            // Safe fallback below
          }
        }
        showToast('Returning to Page 1 💜 (Link PAGE_ONE_URL to your Page 1 file)');
      }

      if (openScrollBtn) openScrollBtn.addEventListener('click', openLetter);
      if (tapHintBtn) tapHintBtn.addEventListener('click', openLetter);
      if (refoldBtn) refoldBtn.addEventListener('click', refoldLetter);
      if (backBtn) backBtn.addEventListener('click', goBackToPageOne);
      if (letterScroller) letterScroller.addEventListener('scroll', updateScrollCue, { passive: true });

      window.addEventListener('resize', function () {
        if (isOpened && scrollBodyWrap) {
          scrollBodyWrap.style.height = computeBodyHeight() + 'px';
          updateScrollCue();
        }
      });

      // Subtle floating dust particles (low density so reading remains calm & focused)
      var canvas = document.getElementById('particles');
      var ctx = canvas && canvas.getContext && canvas.getContext('2d');
      var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var rafId = null;

      if (ctx && !prefersReduced) {
        var width = 0;
        var height = 0;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var dots = [];

        function resizeCanvas() {
          width = window.innerWidth;
          height = window.innerHeight;
          canvas.width = Math.floor(width * dpr);
          canvas.height = Math.floor(height * dpr);
          canvas.style.width = width + 'px';
          canvas.style.height = height + 'px';
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function initDots() {
          dots = [];
          var count = width < 600 ? 18 : 28;
          for (var i = 0; i < count; i++) {
            dots.push({
              x: Math.random() * width,
              y: Math.random() * height,
              r: 1 + Math.random() * 1.9,
              vx: (Math.random() - 0.5) * 0.14,
              vy: -0.12 - Math.random() * 0.22,
              alpha: 0.15 + Math.random() * 0.38,
              phase: Math.random() * Math.PI * 2,
              gold: Math.random() > 0.55
            });
          }
        }

        function tick(time) {
          ctx.clearRect(0, 0, width, height);
          for (var i = 0; i < dots.length; i++) {
            var p = dots[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -8) {
              p.y = height + 8;
              p.x = Math.random() * width;
            }
            if (p.x < -8) p.x = width + 8;
            if (p.x > width + 8) p.x = -8;

            var twinkle = 0.65 + 0.35 * Math.sin(time * 0.0012 + p.phase);
            var a = p.alpha * twinkle;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.gold
              ? 'rgba(248, 224, 178, ' + a.toFixed(3) + ')'
              : 'rgba(230, 194, 255, ' + a.toFixed(3) + ')';
            ctx.fill();
          }
          rafId = window.requestAnimationFrame(tick);
        }

        resizeCanvas();
        initDots();
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(tick);

        window.addEventListener('resize', function () {
          resizeCanvas();
          initDots();
        });
      }
    })();
  window.goToPage = goToPage;
})();

(function () {
  const audio = document.getElementById("bgMusic");
  const btn = document.getElementById("musicBtn");
  if (!audio || !btn) return;

  const savedTime = parseFloat(sessionStorage.getItem("bgMusicTime") || "0");
  const isMuted = sessionStorage.getItem("bgMusicMuted") === "true";

  if (!isNaN(savedTime) && savedTime > 0) audio.currentTime = savedTime;
  audio.muted = isMuted;
  btn.textContent = isMuted ? "🔇" : "🔊";

  function tryPlay() {
    if (audio.paused) {
      audio.play().then(() => {
        btn.textContent = audio.muted ? "🔇" : "🔊";
      }).catch(() => {});
    }
  }

  // Starts music on first tap/click anywhere (mobile-safe)
  document.addEventListener("pointerdown", tryPlay, { once: true });
  tryPlay();

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (audio.paused) {
      audio.muted = false;
      audio.play().catch(() => {});
    } else {
      audio.muted = !audio.muted;
    }
    sessionStorage.setItem("bgMusicMuted", String(audio.muted));
    btn.textContent = audio.muted ? "🔇" : "🔊";
  });

  // Save current position before moving between index.html and last.html
  window.addEventListener("beforeunload", () => {
    sessionStorage.setItem("bgMusicTime", String(audio.currentTime));
  });
})();