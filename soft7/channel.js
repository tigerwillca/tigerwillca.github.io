/* Catalina channel banner. Original drawing. No faces, no lettering. */
(function (g) {
  "use strict";
  function bump(p, a, b) {
    if (p <= a || p >= b) return 0;
    var u = (p - a) / (b - a);
    return Math.sin(Math.PI * u) * Math.sin(Math.PI * u);
  }
  function wing(ctx, s, flip) {
    ctx.save();
    ctx.scale(flip ? -1 : 1, 1);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(70 * s, -28 * s);
    ctx.lineTo(150 * s, -18 * s);
    ctx.lineTo(90 * s, 8 * s);
    ctx.lineTo(130 * s, 22 * s);
    ctx.lineTo(40 * s, 16 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function phoenix(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "rgba(232,184,92,0.92)";
    wing(ctx, s, false);
    wing(ctx, s, true);
    ctx.fillStyle = "rgba(92,36,18,0.94)";
    ctx.beginPath();
    ctx.moveTo(0, -28 * s);
    ctx.lineTo(16 * s, 10 * s);
    ctx.lineTo(8 * s, 70 * s);
    ctx.lineTo(-8 * s, 70 * s);
    ctx.lineTo(-16 * s, 10 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,228,170,0.95)";
    ctx.beginPath();
    ctx.arc(0, -24 * s, 14 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,122,42,0.9)";
    ctx.fillRect(-3 * s, 62 * s, 6 * s, 36 * s);
    ctx.restore();
  }
  function paint(ctx, w, h, p) {
    var rise = 0.5 - 0.5 * Math.cos(Math.PI * 2 * p);
    var fog = 0.55 + 0.28 * Math.cos(Math.PI * 2 * p);
    ctx.clearRect(0, 0, w, h);
    var sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#14182a");
    sky.addColorStop(0.58, "#1a2436");
    sky.addColorStop(0.62, "#102033");
    sky.addColorStop(1, "#0c1828");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(246,223,160,0.9)";
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.18, Math.max(8, h * 0.035), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(220,226,232," + fog * 0.38 + ")";
    for (i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(w * (0.2 + i * 0.3) + Math.sin(p * Math.PI * 2) * 12, h * (0.34 + i * 0.06), w * 0.28, h * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    var i, x, y, a;
    ctx.fillStyle = "rgba(246,223,160," + (0.15 + 0.55 * rise) + ")";
    for (i = 0; i < 28; i++) {
      x = ((i * 97) % 1000) / 1000 * w;
      y = ((i * 53) % 420) / 1000 * h;
      ctx.fillRect(x, y, 1.4, 1.4);
    }
    phoenix(ctx, w * 0.5, h * 0.46, Math.max(0.55, h / 220));
    ctx.strokeStyle = "rgba(246,223,160," + (0.25 + 0.55 * rise) + ")";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (i = 0; i < 7; i++) {
      a = -Math.PI / 2 + i * Math.PI * 2 / 7;
      x = w * 0.5 + Math.cos(a) * h * 0.22;
      y = h * 0.46 + Math.sin(a) * h * 0.16;
      var j = (i + 2) % 7;
      var a2 = -Math.PI / 2 + j * Math.PI * 2 / 7;
      ctx.moveTo(x, y);
      ctx.lineTo(w * 0.5 + Math.cos(a2) * h * 0.22, h * 0.46 + Math.sin(a2) * h * 0.16);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(204,255,0," + (0.35 * (0.3 + rise)) + ")";
    ctx.beginPath();
    for (i = 0; i < 7; i++) {
      a = -Math.PI / 2 + i * Math.PI * 2 / 7;
      x = w * 0.5 + Math.cos(a) * h * 0.05;
      y = h * 0.46 + Math.sin(a) * h * 0.04;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    for (i = 0; i < 7; i++) {
      a = -Math.PI / 2 + i * Math.PI * 2 / 7;
      var sx = w * 0.5 + Math.cos(a) * h * 0.22;
      var sy = h * 0.46 + Math.sin(a) * h * 0.16;
      var rx = w * 0.5 + Math.cos(a) * h * 0.09;
      var ry = h * 0.62;
      x = rx + (sx - rx) * rise;
      y = ry + (sy - ry) * rise;
      ctx.fillStyle = "rgba(255,140,60,0.9)";
      ctx.beginPath();
      ctx.arc(x, y, Math.max(2, h * 0.012), 0, Math.PI * 2);
      ctx.fill();
    }
    var plane = bump(p, 0.06, 0.4);
    if (plane) {
      x = w * (0.08 + 0.55 * ((p - 0.06) / 0.34));
      ctx.globalAlpha = plane * 0.55;
      ctx.fillStyle = "#d6dee8";
      ctx.fillRect(x, h * 0.22, w * 0.08, 3);
      ctx.globalAlpha = 1;
    }
    var arc = bump(p, 0.24, 0.5);
    if (arc) {
      ctx.globalAlpha = arc * 0.7;
      ctx.strokeStyle = "rgba(230,240,255,0.8)";
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.36);
      ctx.quadraticCurveTo(w * 0.48, h * 0.2, w * 0.62, h * 0.66);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(w * 0.62, h * 0.66, 28, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  g.Soft7Channel = { paint: paint };
})(window);
