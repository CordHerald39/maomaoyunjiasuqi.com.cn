/*!
 * main.js — 站点交互
 * 只做三件事：移动端导航、当前页高亮、广告图兜底。不引入任何第三方库。
 */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn, { once: true });
  }

  /* 移动端导航 */
  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    var links = document.getElementById('nav-links');
    if (!toggle || !links) return;

    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '收起导航菜单' : '展开导航菜单');
      toggle.textContent = open ? '✕' : '☰';
    });

    // 点击任一导航项后收起
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      }
    });

    // 视口变宽时复位
    var mq = window.matchMedia('(min-width: 861px)');
    mq.addEventListener('change', function (e) {
      if (e.matches) {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      }
    });
  }

  /* 当前页高亮（对下载/博客子页做前缀匹配） */
  function initActive() {
    var path = location.pathname.replace(/index\.html$/, '');
    var links = document.querySelectorAll('.nav-links a');
    Array.prototype.forEach.call(links, function (a) {
      var href = a.getAttribute('href') || '';
      var clean = href.replace(/^(\.\.\/)+/, '').replace(/index\.html$/, '');
      if (!clean) return;
      if (path === '/' + clean || path === '/' + clean.replace(/\/$/, '') || path.indexOf('/' + clean) === 0) {
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  /* 站内所有外部广告图兜底，避免破图影响 CLS */
  function initAdImages() {
    var imgs = document.querySelectorAll('img[src*="picui.cn"]');
    Array.prototype.forEach.call(imgs, function (img) {
      img.addEventListener('error', function () {
        if (img.dataset.localFallback) return;
        img.dataset.localFallback = '1';
        var depth = (location.pathname.match(/\//g) || []).length - 1;
        var prefix = depth > 0 ? new Array(depth + 1).join('../') : '';
        img.src = prefix + 'assets/img/ad-banner.png';
      });
    });
  }

  ready(function () {
    initNav();
    initActive();
    initAdImages();
  });
})();
