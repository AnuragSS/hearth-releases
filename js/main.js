(function () {
  // --- install tabs (hero + bottom CTA, each scoped to its own card) ---
  document.querySelectorAll(".install-card").forEach((card) => {
    const tabs = card.querySelectorAll(".install-tab");
    const panes = card.querySelectorAll(".install-pane");
    const copyBtn = card.querySelector(".copy-btn");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
        panes.forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        const key = tab.dataset.tab;
        const pane = card.querySelector(`.install-pane[data-pane="${key}"]`);
        if (pane) pane.classList.add("active");
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const activePane = card.querySelector(".install-pane.active code");
        const text = activePane ? activePane.textContent.trim() : "";
        try {
          await navigator.clipboard.writeText(text);
          const original = copyBtn.textContent;
          copyBtn.textContent = "copied";
          setTimeout(() => (copyBtn.textContent = original), 1600);
        } catch (e) {
          /* clipboard API unavailable — silently ignore */
        }
      });
    }
  });

  // --- gentle reveal on scroll ---
  const revealTargets = document.querySelectorAll(".section, .feature-row, .model-card, .step");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "none";
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealTargets.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(14px)";
      el.style.transition = "opacity 0.5s ease, transform 0.5s ease";
      io.observe(el);
    });
  }

  // --- hero terminal: typed demo session ---
  const demoEl = document.getElementById("typedDemo");
  if (!demoEl) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SCRIPT = [
    { text: "$ hearth", cls: "prompt" },
    { text: "picking model… ministral-3b-lite", cls: "c-dim" },
    { text: "safe config: cpu + partial gpu offload (8GB detected)", cls: "c-dim" },
    { text: "", cls: "" },
    { text: "> fix parser.py: handle the empty-list case", cls: "prompt" },
    { text: "", cls: "" },
    { text: "  proposed edit to parser.py", cls: "c-gold" },
    { text: "  - items = data[0]", cls: "c-diff-rm" },
    { text: "  + items = data[0] if data else []", cls: "c-diff-add" },
    { text: "", cls: "" },
    { text: "  apply this edit? [y/N] y", cls: "c-dim" },
    { text: "  ✓ saved parser.py", cls: "c-gold" },
    { text: "", cls: "" },
    { text: "> /quit", cls: "prompt" },
  ];

  if (prefersReducedMotion) {
    demoEl.innerHTML = SCRIPT.map((l) => `<span class="${l.cls}">${l.text}</span>`).join("\n");
    return;
  }

  let lineIdx = 0, charIdx = 0;

  function typeTick() {
    if (lineIdx >= SCRIPT.length) {
      setTimeout(() => {
        demoEl.innerHTML = "";
        lineIdx = 0;
        charIdx = 0;
        typeTick();
      }, 2600);
      return;
    }

    const line = SCRIPT[lineIdx];
    if (charIdx === 0) {
      const span = document.createElement("span");
      span.className = line.cls;
      span.dataset.live = "1";
      demoEl.appendChild(span);
    }

    const liveSpan = demoEl.querySelector('span[data-live="1"]');
    if (charIdx < line.text.length) {
      liveSpan.textContent += line.text[charIdx];
      charIdx++;
      setTimeout(typeTick, line.text.trim() === "" ? 40 : 14 + Math.random() * 18);
    } else {
      liveSpan.removeAttribute("data-live");
      demoEl.appendChild(document.createTextNode("\n"));
      lineIdx++;
      charIdx = 0;
      setTimeout(typeTick, line.cls === "prompt" ? 450 : 90);
    }
  }

  typeTick();
})();
