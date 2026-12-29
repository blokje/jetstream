// Browser-only startup and simulation timer. Keep this script last.
try {
  s = JSON.parse(localStorage.getItem("jetstream-v1"));
  if (!s) start();
} catch {
  start();
}
initializeSave();
hud();
airport();
window.onkeydown = (e) => {
  if (e.key == "Escape") closePanel();
  if (e.code == "Space" && !page && e.target.tagName != "BUTTON") {
    e.preventDefault();
    run(speed ? 0 : 1);
  }
};
window.addEventListener("pagehide", save);
setInterval(() => {
  let now = Date.now(),
    dt = Math.min(1500, now - lastTime);
  lastTime = now;
  if (!speed || page || document.hidden || s.pending || s.dead) return;
  s.progress += (dt * speed) / 60000;
  if (s.progress >= 1) {
    s.progress -= 1;
    let log = s.log[0];
    if(staffing().gap){s.progress=0;speed=0;openPage("team");return}
    tick();
    save();
    if (s.dead || s.pending) {
      openPage(s.dead ? "settings" : "globe");
      return;
    }
    if (log != s.log[0]) toast(s.log[0]);
    if (s.week % 52 == 0 && !s.pending) openPage("cup");
  }
  hud();
}, 500);
