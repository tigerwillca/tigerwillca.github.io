/* Quiet bed for /phoenix/. Original sines from the Soft7 fork ladder.
   Not a voice, not a flute, not a recording. Starts only from the toggle. */
(function () {
  "use strict";
  var ROOTS = [256, 432, 608, 784, 960, 1136, 1312];
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "bed-toggle";
  btn.setAttribute("aria-pressed", "false");
  btn.textContent = "Sound off";
  document.body.appendChild(btn);
  var ac, master, on = false, step = 0, timer = 0;
  function ctx() {
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    if (!ac) {
      ac = new C();
      master = ac.createGain();
      master.gain.value = 0;
      master.connect(ac.destination);
      [256, 512, 768].forEach(function (hz, i) {
        var o = ac.createOscillator();
        var g = ac.createGain();
        o.type = "sine";
        o.frequency.value = hz;
        g.gain.value = i === 0 ? 0.55 : 0.18;
        o.connect(g);
        g.connect(master);
        o.start();
      });
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function chime() {
    if (!on || !ac) return;
    var hz = ROOTS[step % ROOTS.length];
    step += 1;
    var now = ac.currentTime;
    var o = ac.createOscillator();
    var g = ac.createGain();
    o.type = "sine";
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
    o.connect(g);
    g.connect(master);
    o.start(now);
    o.stop(now + 1.05);
  }
  function setOn(next) {
    on = next;
    window.__s7Sound = on;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.textContent = on ? "Sound on" : "Sound off";
    var audio = ctx();
    if (!audio) return;
    var t = audio.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(on ? 0.045 : 0, t + (on ? 0.6 : 0.4));
    clearInterval(timer);
    if (on) {
      chime();
      timer = setInterval(chime, 1100);
    }
  }
  btn.addEventListener("click", function () { setOn(!on); });
})();
