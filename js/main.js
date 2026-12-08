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
          copyBtn.textContent = "Copied!";
          setTimeout(() => (copyBtn.textContent = original), 1600);
        } catch (e) {
          /* clipboard API unavailable — silently ignore */
        }
      });
    }
  });

  // --- gentle reveal on scroll ---
  const revealTargets = document.querySelectorAll(".section, .card, .model-card");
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
      el.style.transform = "translateY(16px)";
      el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
      io.observe(el);
    });
  }
})();
