// Runs the panel on each page: choosing a size scales the menu bar and the window.
{
  const $ = id => document.getElementById(id), root = document.documentElement;
  const win = $("window"), panel = $("panel"), menu = $("menu");
  const normal = { w: 1920, h: 1080 };
  let size = normal;

  // How large the window is drawn: the real ratio between the sizes, as far as it fits.
  function layout() {
    const ratio = normal.w / size.w;
    let scale, ui;
    if (innerWidth > 1080) {
      const room = Math.min((innerWidth - 508 - 32) / win.offsetWidth, (innerHeight - 34 * 1.35 - 28) / win.offsetHeight);
      const base = Math.min(1.15, room * .88);
      scale = Math.min(room, base * ratio);
      ui = Math.min(1.35, ratio);
    } else {
      scale = ratio > 1 ? 1 : .94 * ratio ** .8;
      ui = 1;
    }
    root.style.setProperty("--s", scale.toFixed(4));
    root.style.setProperty("--ui", Math.max(ui, .5).toFixed(3));
  }

  const chosen = b => +b.dataset.w === size.w && +b.dataset.h === size.h;
  function choose(w, h) {
    size = { w, h };
    for (const b of document.querySelectorAll(".size-choice")) b.setAttribute("aria-pressed", chosen(b));
    $("now").textContent = `${w} × ${h}`;
    $("back").hidden = w === normal.w && h === normal.h;
    layout();
  }

  panel.addEventListener("click", e => { const b = e.target.closest(".size-choice"); if (b) choose(+b.dataset.w, +b.dataset.h); });
  $("back").addEventListener("click", () => {
    choose(normal.w, normal.h);
    document.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  });
  menu.addEventListener("click", () => menu.setAttribute("aria-expanded", !panel.classList.toggle("closed")));

  // Pro: a size of the visitor's own takes the last place in the row.
  const form = $("new");
  if (form) {
    const w = $("width"), h = $("height"), add = form.querySelector("button"), more = $("more");
    const fits = () => +w.value >= 640 && +w.value <= 3840 && +h.value >= 360 && +h.value <= 2160;
    const open = on => { form.hidden = !on; more.setAttribute("aria-expanded", on); };
    more.addEventListener("click", () => { open(form.hidden); if (!form.hidden) w.focus(); });
    form.addEventListener("input", e => {
      e.target.value = e.target.value.replace(/\D/g, "");
      add.disabled = !fits();
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!fits()) return;
      // Sizes are even, as in the app.
      const [width, height] = [w, h].map(f => +f.value - f.value % 2);
      if (![...document.querySelectorAll(".size-choice")].some(b => +b.dataset.w === width && +b.dataset.h === height)) {
        const chip = $("custom").querySelector(".chip:nth-of-type(3)");
        chip.dataset.w = width;
        chip.dataset.h = height;
        chip.textContent = `${width} × ${height}`;
      }
      choose(width, height);
      form.reset();
      add.disabled = true;
      open(false);
      more.focus({ preventScroll: true });
    });
  }

  const clock = $("clock"), tick = () => {
    const d = new Date();
    clock.textContent = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    setTimeout(tick, 60000 - d % 60000);
  };
  tick();
  addEventListener("resize", layout);
  layout();
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("still")));
}
