/* KAKÈLAB — menus de l'en-tête commun (pages statiques). */
(function () {
  var head = document.getElementById('kx-header');
  if (!head) return;
  var groups = [].slice.call(head.querySelectorAll('.kx-groupbtn'));
  function closeAll(except) {
    groups.forEach(function (b) { if (b !== except) b.setAttribute('aria-expanded', 'false'); });
  }
  groups.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = btn.getAttribute('aria-expanded') === 'true';
      closeAll(btn);
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  });
  document.addEventListener('click', function (e) {
    if (!head.contains(e.target)) closeAll(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAll(null); }
  });
  var burger = document.getElementById('kx-burger');
  var panel = document.getElementById('kx-mobilenav');
  if (burger && panel) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', open ? 'false' : 'true');
      burger.setAttribute('aria-label', open ? 'Ouvrir le menu' : 'Fermer le menu');
      if (open) { panel.setAttribute('hidden', ''); document.body.classList.remove('kx-menu-open'); }
      else { panel.removeAttribute('hidden'); document.body.classList.add('kx-menu-open'); }
    });
  }
})();
