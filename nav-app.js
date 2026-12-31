// Menus de l'en-tete : ouverture/fermeture sans dependance a l'application.
(function () {
  var buttons = Array.prototype.slice.call(document.querySelectorAll('button[id^="nav-group-button-"]'));
  function panelOf(b) { var id = b.getAttribute('aria-controls'); return id ? document.getElementById(id) : null; }
  function closeAll(except) {
    buttons.forEach(function (b) {
      if (b === except) return;
      b.setAttribute('aria-expanded', 'false');
      var p = panelOf(b); if (p) p.style.display = 'none';
    });
  }
  buttons.forEach(function (b) {
    var p = panelOf(b); if (!p) return;
    p.style.display = 'none';
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var open = b.getAttribute('aria-expanded') === 'true';
      closeAll(b);
      b.setAttribute('aria-expanded', open ? 'false' : 'true');
      p.style.display = open ? 'none' : 'block';
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('header')) closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
})();
