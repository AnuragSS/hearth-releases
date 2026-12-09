(function () {
  // --- install tabs, scoped per group (hero install + bottom CTA are separate groups) ---
  document.querySelectorAll(".install-tabs").forEach((tabGroup) => {
    const tabs = tabGroup.querySelectorAll(".install-tab");
    const card = tabGroup.nextElementSibling; // .install-card immediately follows
    const panes = card ? card.querySelectorAll(".install-pane") : [];
    const copyBtn = card ? card.querySelector(".copy-btn") : null;

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
        panes.forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        const key = tab.dataset.tab;
        const pane = card ? card.querySelector(`.install-pane[data-pane="${key}"]`) : null;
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
          copyBtn.textContent = "Copied";
          setTimeout(() => (copyBtn.textContent = original), 1600);
        } catch (e) {
          /* clipboard API unavailable — silently ignore */
        }
      });
    }
  });

  // --- gentle reveal on scroll ---
  const revealTargets = document.querySelectorAll(".feature-text, .feature-visual, .model-row, .step");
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
      { threshold: 0.1 }
    );
    revealTargets.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(12px)";
      el.style.transition = "opacity 0.5s ease, transform 0.5s ease";
      io.observe(el);
    });
  }
})();
