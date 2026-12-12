(function () {
  var last = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY || 0;
    var down = y > last && y > 180;
    var els = document.querySelectorAll('.bot-btn,.float-wpp,.topo-btn');
    for (var i = 0; i < els.length; i++) els[i].classList.toggle('recuado', down);
    last = y;
  }, { passive: true });
})();
