/**
 * 独立用户埋点模块（51.la 统计 + 统一事件上报接口）
 * 后续新增百度统计、GA4、Umami 或自定义埋点均可统一维护在此文件
 */
(() => {
  'use strict';

  const LA_SCRIPT_ID = 'LA_COLLECT';
  const LA_CONFIG = {
    id: '3RmEklmXfBz7QHIe',
    ck: '3RmEklmXfBz7QHIe',
  };

  const init51LA = () => {
    if (document.getElementById(LA_SCRIPT_ID)) {
      window.LA?.init?.(LA_CONFIG);
      return;
    }
    const script = document.createElement('script');
    script.id = LA_SCRIPT_ID;
    script.charset = 'UTF-8';
    script.src = 'https://sdk.51.la/js-sdk-pro.min.js';
    script.onload = () => window.LA?.init?.(LA_CONFIG);
    script.onerror = () => script.remove();
    (document.head || document.documentElement).appendChild(script);
  };

  const track = (eventName, payload) => {
    try {
      if (typeof window.LA?.track === 'function') {
        window.LA.track(eventName, payload || {});
      }
    } catch {
      // Ignore analytics errors so storefront interactions are never blocked
    }
  };

  const destroy = () => {
    delete window.NanbeiAnalytics;
  };

  init51LA();

  window.NanbeiAnalytics = Object.freeze({
    version: '1.0.0',
    track,
    destroy,
  });
})();
