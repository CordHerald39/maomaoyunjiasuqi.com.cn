/*!
 * ad.js — 全站广告位控制
 * 目标：每次打开页面、每次刷新（含 F5 / Ctrl+R / 从搜索落地）都弹出一次。
 * 不做任何 localStorage / sessionStorage / cookie 记忆，因此不存在“看过了就不再弹”。
 * SEO：弹窗在 HTML 中为 hidden，正文先完整输出，JS 延迟挂载，不阻塞首屏与抓取。
 */
(function () {
  'use strict';

  var POPUP_DELAY = 1100;   // 首屏渲染后再弹，避免影响 LCP / 抓取
  var CORNER_DELAY = 2600;  // 侧边挂件稍后出现

  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    }
  }

  /* ---------------------------------------------------------------- 弹窗 */
  function initPopup() {
    var mask = document.getElementById('ad-popup');
    if (!mask) return;

    var box = mask.querySelector('.popup-content');
    var closeBtn = mask.querySelector('.popup-close');
    var lastFocus = null;
    var opened = false;
    var timer = null;

    function open() {
      if (opened) return;
      opened = true;
      lastFocus = document.activeElement;
      mask.hidden = false;
      mask.classList.add('is-open');
      document.body.classList.add('is-locked');
      if (closeBtn) {
        closeBtn.focus({ preventScroll: true });
      }
      document.addEventListener('keydown', onKeydown);
      mask.addEventListener('click', onMaskClick);
    }

    function close() {
      if (!opened) return;
      opened = false;
      mask.classList.remove('is-open');
      mask.hidden = true;
      document.body.classList.remove('is-locked');
      document.removeEventListener('keydown', onKeydown);
      mask.removeEventListener('click', onMaskClick);
      if (lastFocus && lastFocus.focus) {
        lastFocus.focus({ preventScroll: true });
      }
    }

    function onMaskClick(e) {
      // 点遮罩关闭；点内容区不关闭
      if (e.target === mask) close();
    }

    function onKeydown(e) {
      if (e.key === 'Escape') {
        close();
        return;
      }
      if (e.key !== 'Tab' || !box) return;
      // 焦点循环，避免 Tab 跑到背后的正文
      var f = box.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0];
      var last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        close();
      });
    }

    // 广告位点击不做拦截：保留 target="_blank" + rel="sponsored noopener noreferrer"
    timer = window.setTimeout(open, POPUP_DELAY);

    // 页面进入后台再回来（bfcache 恢复）时重新弹，保证“每次回到页面都弹”
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) {
        window.clearTimeout(timer);
        opened = false;
        mask.classList.remove('is-open');
        mask.hidden = true;
        document.body.classList.remove('is-locked');
        timer = window.setTimeout(open, 600);
      }
    });

    // 兜底：图片挂了换本地图，避免弹窗里出现破图
    var img = mask.querySelector('.popup-image');
    if (img) {
      img.addEventListener('error', function () {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        var base = (img.getAttribute('data-fallback') || '').replace(/\/$/, '');
        img.src = base ? base + '/assets/img/ad-banner.png' : '/assets/img/ad-banner.png';
      });
    }
  }

  /* ------------------------------------------------------ 侧边悬浮广告 */
  function initCorner() {
    var corner = document.getElementById('corner-ad');
    if (!corner) return;
    var btn = corner.querySelector('.corner-close');
    var timer = window.setTimeout(function () {
      corner.hidden = false;
    }, CORNER_DELAY);

    if (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        window.clearTimeout(timer);
        corner.hidden = true;
      });
    }
  }

  /* -------------------------------------------------------- 软文广告位 */
  function initSlots() {
    var slots = document.querySelectorAll('.ad-slot a[target="_blank"]');
    Array.prototype.forEach.call(slots, function (a) {
      a.addEventListener('click', function () {
        // 仅用于统计埋点占位；不阻止默认跳转
        if (window.dataLayer && typeof window.dataLayer.push === 'function') {
          window.dataLayer.push({ event: 'ad_click', ad_href: a.href });
        }
      });
    });
  }

  ready(function () {
    initPopup();
    initCorner();
    initSlots();
  });
})();
