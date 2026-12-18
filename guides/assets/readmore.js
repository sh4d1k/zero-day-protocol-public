/* Read more (19 Dec 2026): when a page's "read more" opens, bring its text into view.
 * `#more` in the address opens every one (a preview of the whole page). */
(function () {
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d || !d.classList || !d.classList.contains('read-more') || !d.open) return;
    setTimeout(function () { d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
  }, true);
  if (location.hash === '#more') {
    var all = document.querySelectorAll('details.read-more');
    for (var i = 0; i < all.length; i++) all[i].open = true;
  }
})();
