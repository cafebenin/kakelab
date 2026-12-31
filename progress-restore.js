// Progression locale de la page « Ma progression » : cases à cocher conservées
// dans le navigateur (clé identique à l'application), sans envoi ni compte.
(function () {
  var KEY = 'cn_campus_progress_v1';
  var boxes = Array.prototype.slice.call(document.querySelectorAll('input[id^="step-"]'));
  if (!boxes.length) return;

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  function paint() {
    var done = boxes.filter(function (b) { return b.checked; });
    var total = boxes.length;
    var pct = total ? Math.round((done.length / total) * 100) : 0;
    var head = document.querySelector('[role="progressbar"]');
    var counter = head && head.previousElementSibling
      ? head.previousElementSibling.querySelector('span:last-child') : null;
    if (counter) counter.textContent = done.length + '/' + total + ' · ' + pct + ' %';
    if (head) {
      head.setAttribute('aria-valuenow', String(pct));
      head.style.background = '#dce9e4';
      head.style.height = '12px';
      head.style.borderRadius = '9999px';
      head.style.overflow = 'hidden';
      head.style.marginTop = '8px';
      var fill = head.firstElementChild;
      if (fill) {
        fill.style.width = pct + '%';
        fill.style.height = '100%';
        fill.style.background = '#1c7566';
        fill.style.borderRadius = '9999px';
      }
    }
  }
  var saved = read();
  boxes.forEach(function (b) {
    if (saved.indexOf(b.id) !== -1) b.checked = true;
    b.addEventListener('change', function () {
      var list = boxes.filter(function (x) { return x.checked; }).map(function (x) { return x.id; });
      write(list);
      paint();
    });
  });
  paint();
})();
