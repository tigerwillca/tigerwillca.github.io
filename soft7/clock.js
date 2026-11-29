/* Shared 7.7s clock. Visual breath is 7 crests per loop, not a 16 Hz flash. */
(function (g) {
  "use strict";
  var PERIOD = 7700;
  function phase() {
    return (Date.now() % PERIOD) / PERIOD;
  }
  function breath(soundOn) {
    var s = 0.5 - 0.5 * Math.cos(phase() * Math.PI * 2 * 7);
    return soundOn ? (0.5 + 0.5 * s) : (0.78 + 0.22 * s);
  }
  g.Soft7Clock = { period: PERIOD, phase: phase, breath: breath };
})(window);
