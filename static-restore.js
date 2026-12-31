// Petits gestes de page rendus en JavaScript simple : avertissement médical,
// mode sombre, bandeau du haut. Rien n'est envoyé, tout reste dans le navigateur.
(function () {
  // 1. Avertissement médical : mémoriser l'accord et refermer le bandeau.
  var aside = document.querySelector('aside[aria-label="Avertissement médical"], aside[aria-label="Medical notice"]');
  if (aside) {
    var btn = aside.querySelector('button');
    if (btn) {
      btn.style.background = '#b7e0cf';
      btn.style.color = '#0d2b36';
      btn.style.border = '0';
      btn.style.padding = '8px 16px';
      btn.style.borderRadius = '10px';
      btn.style.fontWeight = '600';
    }
    if (btn) btn.addEventListener('click', function () {
      try { localStorage.setItem('cn_disclaimer_v1', 'accepted'); } catch (e) {}
      aside.style.display = 'none';
    });
  }

  // 2. Mode sombre : même classe et même clé que l'application.
  var toggle = document.querySelector('button[aria-label*="Mode sombre"], button[aria-label*="Dark mode"]');
  if (toggle) toggle.addEventListener('click', function () {
    var next = !document.documentElement.classList.contains('cn-dark');
    document.documentElement.classList.toggle('cn-dark', next);
    try { localStorage.setItem('cn-dark', next ? '1' : '0'); } catch (e) {}
    toggle.setAttribute('aria-pressed', next ? 'true' : 'false');
  });

  // 3. Bandeau « version publique » : le fermer.
  var closer = document.querySelector('button[aria-label="Fermer ce message"], button[aria-label="Close this message"]');
  if (closer) closer.addEventListener('click', function () {
    var bar = closer.closest('div');
    while (bar && bar.parentElement && bar.parentElement !== document.body) bar = bar.parentElement;
    if (bar) bar.style.display = 'none';
  });

  // 4. Boutons sans contenu (panneau rendu par l'application) : on les retire
  //    plutôt que de laisser un contrôle qui ne répond pas.
  ['Sur cette page', 'On this page'].forEach(function (label) {
    Array.prototype.slice.call(document.querySelectorAll('button')).forEach(function (b) {
      if ((b.textContent || '').trim().indexOf(label) === 0 && !b.dataset.restored) {
        b.dataset.restored = '1';
        b.style.display = 'none';
      }
    });
  });
})();
