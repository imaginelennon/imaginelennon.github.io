(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var grid = document.getElementById('grid'), empty = document.getElementById('empty');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));

  // featured preview plays on its own unless the visitor prefers less motion
  var fv = document.querySelector('.featured video');
  if (fv) { if (still) fv.removeAttribute('autoplay'); else fv.play().catch(function () {}); }

  // card previews play while hovered or focused
  cards.forEach(function (c) {
    var v = c.querySelector('video'); if (!v || still) return;
    function on() { v.currentTime = 0; v.play().then(function () { c.classList.add('playing'); }).catch(function () {}); }
    function off() { v.pause(); c.classList.remove('playing'); }
    c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') on(); });
    c.addEventListener('pointerleave', off);
    c.addEventListener('focus', on); c.addEventListener('blur', off);
  });

  // filters: one chip at a time, plus search
  var tag = 'All', q = '';
  function apply() {
    var shown = 0;
    cards.forEach(function (c) {
      var okTag = tag === 'All' || (c.dataset.tags || '').split('|').indexOf(tag) >= 0;
      var okQ = !q || (c.dataset.search || '').indexOf(q) >= 0;
      c.hidden = !(okTag && okQ); if (!c.hidden) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  }
  var chips = document.getElementById('chips'), qi = document.getElementById('q');
  if (chips) chips.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    document.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    tag = b.dataset.tag; apply();
  });
  if (qi) qi.addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); apply(); });

  // share the featured game
  var sb = document.getElementById('shareF'), note = document.getElementById('toastF');
  if (sb) sb.addEventListener('click', function () {
    var url = new URL(sb.dataset.href, location.href).href, title = sb.dataset.title;
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
    navigator.clipboard.writeText(url).then(function () { note.textContent = 'Link copied'; }, function () { note.textContent = url; });
  });
})();
