/* Tambahan efek untuk Studio Senja
   Cara pakai: taruh file ini sefolder dengan index.html, lalu tambahkan
   <script src="tambahan.js"></script> tepat sebelum </body> */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sentuh = window.matchMedia('(pointer: coarse)').matches;

  function progres() {
    var maks = document.documentElement.scrollHeight - innerHeight;
    return maks > 0 ? Math.min(1, Math.max(0, scrollY / maks)) : 0;
  }

  /* ---------- Gaya ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.awan{position:fixed;z-index:-2;border-radius:50%;background:#fff;filter:blur(26px);pointer-events:none;left:-40vw}' +
    '@keyframes lewat{from{transform:translateX(0)}to{transform:translateX(160vw)}}' +
    '#cahaya{position:fixed;left:0;top:0;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;' +
    'pointer-events:none;z-index:4;opacity:0;transition:opacity .4s;' +
    'background:radial-gradient(circle,rgba(255,214,140,.30),rgba(255,214,140,0) 65%)}' +
    '#jatuh{position:fixed;inset:0;z-index:-3;pointer-events:none}';
  document.head.appendChild(css);

  /* ---------- 1. Awan melayang (terlihat saat pagi) ---------- */
  var awan = [];
  [[12, 260, 70, 70], [28, 340, 90, 110], [8, 200, 55, 150], [38, 300, 80, 40]].forEach(function (a) {
    var d = document.createElement('div');
    d.className = 'awan';
    d.style.cssText = 'top:' + a[0] + 'vh;width:' + a[1] + 'px;height:' + a[2] + 'px;' +
      (reduce ? 'left:' + (a[3] % 80) + 'vw;' : 'animation:lewat ' + (a[3] + 90) + 's linear infinite;animation-delay:-' + a[3] + 's;');
    document.body.appendChild(d);
    awan.push(d);
  });

  /* ---------- 2. Bintang jatuh (terlihat saat malam) ---------- */
  var cv = document.createElement('canvas');
  cv.id = 'jatuh';
  document.body.appendChild(cv);
  var cx = cv.getContext('2d');
  var jatuh = [], berikut = 0;

  function ukuran() { cv.width = innerWidth; cv.height = innerHeight; }
  ukuran();
  addEventListener('resize', ukuran);

  function loop(t) {
    var p = progres();
    cx.clearRect(0, 0, cv.width, cv.height);
    if (p > .55 && t > berikut) {
      jatuh.push({
        x: Math.random() * cv.width * .9 + cv.width * .1,
        y: Math.random() * cv.height * .35,
        v: 9 + Math.random() * 6, umur: 0
      });
      berikut = t + 1500 + Math.random() * 3500;
    }
    jatuh = jatuh.filter(function (s) { return s.umur < 60; });
    jatuh.forEach(function (s) {
      var dx = -s.v * .9, dy = s.v * .5;
      s.x += dx; s.y += dy; s.umur++;
      var a = 1 - s.umur / 60;
      var g = cx.createLinearGradient(s.x, s.y, s.x - dx * 9, s.y - dy * 9);
      g.addColorStop(0, 'rgba(255,255,255,' + a + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      cx.strokeStyle = g; cx.lineWidth = 2; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(s.x, s.y); cx.lineTo(s.x - dx * 9, s.y - dy * 9); cx.stroke();
    });
    requestAnimationFrame(loop);
  }
  if (!reduce) requestAnimationFrame(loop);

  /* ---------- 3. Cahaya mengikuti kursor ---------- */
  var cahaya = document.createElement('div');
  cahaya.id = 'cahaya';
  if (!sentuh) document.body.appendChild(cahaya);
  var tx = 0, ty = 0, cxp = 0, cyp = 0;
  addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; cahaya.style.opacity = 1; });
  document.addEventListener('mouseleave', function () { cahaya.style.opacity = 0; });
  function ikut() {
    cxp += (tx - cxp) * .12; cyp += (ty - cyp) * .12;
    cahaya.style.transform = 'translate(' + cxp + 'px,' + cyp + 'px)';
    requestAnimationFrame(ikut);
  }
  if (!sentuh) ikut();

  /* ---------- Atur awan sesuai waktu ---------- */
  function atur() {
    var p = progres();
    var o = Math.max(0, Math.min(.85, 1 - p * 2.4));
    awan.forEach(function (d) { d.style.opacity = o; });
  }
  addEventListener('scroll', atur, { passive: true });
  atur();
})();       