/* KAKÈLAB — mouvement discret : apparition au défilement, en-tête compact.
   Les classes sont ajoutées par ce script : si le script ne charge pas, rien n'est masqué. */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  function onScroll(){
    if (window.scrollY > 30) root.classList.add('kx-scrolled');
    else root.classList.remove('kx-scrolled');
  }
  onScroll(); window.addEventListener('scroll', onScroll, {passive:true});

  if (reduce) return;

  function start(){
    var main = document.querySelector('main');
    if (!main) return;
    var nodes = main.querySelectorAll('section, article, [class*="rounded-2xl"]');
    var i = 0, list = [];
    Array.prototype.forEach.call(nodes, function(el){
      if (el.closest('header, footer, nav')) return;
      if (el.hasAttribute('data-kx-skip')) return;
      var r = el.getBoundingClientRect();
      if (r.height < 60 || el.offsetParent === null) return;
      if (el.parentElement && el.parentElement.closest('.kx-rv')) return;
      el.classList.add('kx-rv', 'kx-d' + (i % 3)); i++; list.push(el);
    });
    if (!('IntersectionObserver' in window)){
      list.forEach(function(el){ el.classList.add('kx-in'); });
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting){ e.target.classList.add('kx-in'); io.unobserve(e.target); }
      });
    }, {rootMargin:'0px 0px -6% 0px', threshold:0.05});
    list.forEach(function(el){ io.observe(el); });
    /* filet de sécurité : tout ce qui est encore caché après 6 s est révélé */
    setTimeout(function(){ list.forEach(function(el){ el.classList.add('kx-in'); }); }, 6000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(start, 120); });
  else setTimeout(start, 120);
})();
