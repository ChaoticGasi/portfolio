(() => {
  const stageWrap = document.querySelector(".portfolio-stage");
  const stage = document.querySelector(".portfolio-canvas");
  if (!stageWrap || !stage) return;

  const stageWidth = 1920;
  const stageHeight = 1080;

  function viewportSize() {
    const visualViewport = window.visualViewport;
    return {
      width: visualViewport?.width || window.innerWidth,
      height: visualViewport?.height || window.innerHeight,
    };
  }

  function fitStage() {
    const viewport = viewportSize();
    const inset = Math.min(24, Math.max(10, Math.min(viewport.width, viewport.height) * 0.025));
    const availableWidth = Math.max(1, viewport.width - inset * 2);
    const availableHeight = Math.max(1, viewport.height - inset * 2);
    const scale = Math.min(availableWidth / stageWidth, availableHeight / stageHeight);

    stageWrap.style.width = `${stageWidth * scale}px`;
    stageWrap.style.height = `${stageHeight * scale}px`;
    stage.style.setProperty("--portfolio-scale", scale.toFixed(6));
  }

  window.addEventListener("resize", fitStage, { passive: true });
  window.visualViewport?.addEventListener("resize", fitStage, { passive: true });
  window.visualViewport?.addEventListener("scroll", fitStage, { passive: true });
  fitStage();
  requestAnimationFrame(fitStage);
})();
