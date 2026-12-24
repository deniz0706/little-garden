// Toprak / tohum / sulama: önce animasyon oynar, sonra eylem uygulanır.
(() => {
  "use strict";
  const canvas = document.getElementById("garden");
  const wrap = canvas.parentElement;
  const ICONS = { hoe: "⛏️", seed: "🌱", water: "💧" };
  let start = null, busy = false, fingers = 0;

  const block = e => e.stopPropagation();

  wrap.addEventListener("pointerdown", e => {
    if (e.target !== canvas) return;
    if (busy) return block(e);
    fingers++;
    start = fingers === 1 ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null;
  }, true);

  wrap.addEventListener("pointermove", e => {
    if (busy) return block(e);
    if (start && e.pointerId === start.id &&
        Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) start = null;
  }, true);

  wrap.addEventListener("lostpointercapture", e => { if (busy) block(e); }, true);
  wrap.addEventListener("pointercancel", () => { fingers = 0; start = null; }, true);

  wrap.addEventListener("pointerup", e => {
    if (!e.isTrusted || e.target !== canvas) return;
    fingers = Math.max(0, fingers - 1);
    if (busy) return block(e);
    const tool = document.querySelector(".tool.active")?.dataset.tool;
    const tap = start && start.id === e.pointerId;
    start = null;
    if (!tap || !ICONS[tool] || document.documentElement.classList.contains("reduce-motion")) return;
    block(e);
    busy = true;
    const data = { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, bubbles: true };
    const fx = document.createElement("span");
    fx.textContent = ICONS[tool];
    fx.style.cssText = `position:fixed;left:${e.clientX - 16}px;top:${e.clientY - 48}px;font-size:32px;pointer-events:none;z-index:4;transform-origin:80% 90%`;
    document.body.append(fx);
    const frames = tool === "hoe"
      ? [{ transform: "rotate(35deg)" }, { transform: "rotate(-55deg) translateY(10px)" }, { transform: "rotate(35deg)" }]
      : [{ transform: "translateY(-14px)", opacity: .4 }, { transform: "translateY(20px)", opacity: 1 }];
    fx.animate(frames, { duration: 330, iterations: 3 }).onfinish = () => {
      fx.remove();
      busy = false;
      canvas.dispatchEvent(new PointerEvent("pointerup", data));
    };
  }, true);
})();
