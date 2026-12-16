/*
 * site.js — Shared header menu, interactive Before/After scrubbers,
 * hero Phone Stage switcher, and centralized community links (Dec 2026).
 */
document.documentElement.classList.add('js');

/*
 * Single source of truth for external community links.
 * Paste your Discord invite URL (and future YouTube / X / Reddit links) here once
 * and every page on mtxgames.lk updates automatically.
 */
window.MTX_LINKS = {
  playStore: 'https://play.google.com/store/apps/details?id=com.mtxgames.zerodayprotocol',
  discord: '', // e.g. 'https://discord.gg/your-invite'
  youtube: '',
  reddit: '',
  x: ''
};

document.addEventListener('DOMContentLoaded', function () {
  /* 1. Mobile Header Menu */
  var header = document.querySelector('.site-header');
  var button = header && header.querySelector('.site-menu-btn');
  if (button) {
    function setOpen(open) {
      header.classList.toggle('open', open);
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    button.addEventListener('click', function () {
      setOpen(!header.classList.contains('open'));
    });
    header.querySelectorAll('.site-nav a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('click', function (e) {
      if (header.classList.contains('open') && !header.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('open')) {
        setOpen(false);
        button.focus();
      }
    });
  }

  /* 2. Before / After Interactive Scrubbers */
  document.querySelectorAll('.ba-compare').forEach(function (box) {
    var range = box.querySelector('input[type="range"]');
    if (!range) return;
    function sync() {
      box.style.setProperty('--pos', range.value + '%');
    }
    range.addEventListener('input', sync);
    range.addEventListener('change', sync);
    sync();
  });

  /* 3. Tabbed Before/After Switcher (if present on page) */
  document.querySelectorAll('[data-ba-tabs]').forEach(function (wrap) {
    var box = wrap.querySelector('.ba-compare');
    var beforeImg = box && box.querySelector('.ba-before');
    var afterImg = box && box.querySelector('.ba-after');
    var beforeTag = box && box.querySelector('.ba-tag-before');
    var afterTag = box && box.querySelector('.ba-tag-after');
    var range = box && box.querySelector('input[type="range"]');
    var captionEl = wrap.querySelector('[data-ba-caption]');
    var buttons = wrap.querySelectorAll('[data-ba-btn]');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); b.classList.remove('active'); });
        btn.setAttribute('aria-pressed', 'true');
        btn.classList.add('active');
        if (beforeImg) { beforeImg.src = btn.dataset.before; beforeImg.alt = btn.dataset.beforeAlt || ''; }
        if (afterImg) { afterImg.src = btn.dataset.after; afterImg.alt = btn.dataset.afterAlt || ''; }
        if (beforeTag) beforeTag.textContent = btn.dataset.beforeLabel || 'BEFORE';
        if (afterTag) afterTag.textContent = btn.dataset.afterLabel || 'AFTER';
        if (captionEl && btn.dataset.caption) captionEl.textContent = btn.dataset.caption;
        if (range && box) {
          range.value = '50';
          box.style.setProperty('--pos', '50%');
        }
      });
    });
  });

  /* 4. Interactive Hero Phone Stage Switcher */
  document.querySelectorAll('[data-phone-stage]').forEach(function (stage) {
    var img = stage.querySelector('[data-stage-img]');
    var label = stage.querySelector('[data-stage-label]');
    var sub = stage.querySelector('[data-stage-sub]');
    var tabs = stage.querySelectorAll('[data-stage-tab]');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        if (img) {
          img.src = tab.dataset.src;
          img.alt = tab.dataset.alt || '';
        }
        if (label) label.textContent = tab.dataset.label || '';
        if (sub) sub.textContent = tab.dataset.sub || '';
      });
    });
  });

  /* 5. Wire centralized Discord link if configured */
  if (window.MTX_LINKS && window.MTX_LINKS.discord) {
    document.querySelectorAll('[data-discord-link]').forEach(function (el) {
      el.setAttribute('href', window.MTX_LINKS.discord);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
    });
  }
});
