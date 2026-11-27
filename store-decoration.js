/**
 * 南北 AI 店铺装修主入口（v5.0.0 原子化多主题架构）
 *
 * 目录结构：
 * - store-decoration.js          主入口（配置默认主题、加载主题与独立模块）
 * - themes/<主题名>/theme.css     主题样式（每个主题独立目录）
 * - themes/<主题名>/theme.js      主题生命周期与专属交互
 * - modules/analytics.js         独立用户埋点模块（51.la 等）
 * - modules/quick-dock.css/.js   独立「常用入口」悬浮按钮与弹窗组件
 *
 * 新增主题步骤：
 * 1. 在 themes/ 下新建 <新主题名>/theme.css 和 theme.js
 * 2. 将 <新主题名> 加入下方 CONFIG.availableThemes
 * 3. 在线预览：访问 https://nanbei-ai.store/?nb_theme=<新主题名>
 * 4. 确认无误后将 CONFIG.defaultTheme 改为 <新主题名> 并 git push 即可全站切换
 */
(() => {
  'use strict';

  const CONFIG = {
    version: '5.0.0',
    defaultTheme: 'warm-brutalist',
    availableThemes: ['warm-brutalist'],
    modules: {
      analytics: true,
      quickDock: true,
    },
  };

  const STORE_API = 'NanbeiStore';
  const LEGACY_API = 'NanbeiOriginalPolish';
  const ROOT_CLASS = 'nb-store';

  // Detect base URL from current script so both Cloudflare Pages and jsDelivr failover work seamlessly
  const detectBaseUrl = () => {
    const src = document.currentScript?.src || '';
    if (src) {
      try {
        return new URL('./', src).href;
      } catch {
        // Fallback below
      }
    }
    return 'https://assets.nanbei-ai.store/';
  };

  const BASE_URL = detectBaseUrl();
  const assetUrl = (relPath) => `${BASE_URL}${relPath}?v=${encodeURIComponent(CONFIG.version)}`;

  const resolveTheme = (requested) => {
    if (requested && CONFIG.availableThemes.includes(requested)) return requested;
    try {
      const param = new URLSearchParams(window.location.search).get('nb_theme');
      if (param && CONFIG.availableThemes.includes(param)) return param;
    } catch {
      // Ignore malformed URLs
    }
    return CONFIG.defaultTheme;
  };

  const head = () => document.head || document.documentElement;
  const injectedNodes = [];

  const loadCss = (id, relPath, onLoad) => {
    document.getElementById(id)?.remove();
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = assetUrl(relPath);
    if (onLoad) link.onload = onLoad;
    head().appendChild(link);
    injectedNodes.push(link);
    return link;
  };

  const loadJs = (id, relPath) => {
    document.getElementById(id)?.remove();
    const script = document.createElement('script');
    script.id = id;
    script.defer = true;
    script.src = assetUrl(relPath);
    head().appendChild(script);
    injectedNodes.push(script);
    return script;
  };

  // Clean up any previous monolithic or modular instance
  window.NanbeiWarmBoutique?.destroy?.();
  window[STORE_API]?.destroy?.();
  window[LEGACY_API]?.destroy?.();
  document.getElementById('nanbei-original-polish-style')?.remove();

  let activeTheme = null;

  const unmountTheme = () => {
    if (activeTheme && window.NanbeiThemes?.[activeTheme]?.destroy) {
      window.NanbeiThemes[activeTheme].destroy();
    }
    document.getElementById('nb-theme-css')?.remove();
    document.getElementById('nb-theme-js')?.remove();
    document.documentElement.removeAttribute('data-nb-theme');
    activeTheme = null;
  };

  const mountTheme = (themeName) => {
    const nextTheme = resolveTheme(themeName);
    unmountTheme();
    activeTheme = nextTheme;
    document.documentElement.classList.add(ROOT_CLASS);
    document.documentElement.setAttribute('data-nb-theme', nextTheme);

    loadCss('nb-theme-css', `themes/${nextTheme}/theme.css`, () => {
      document.getElementById('nb-boot-bg')?.remove();
    });
    loadJs('nb-theme-js', `themes/${nextTheme}/theme.js`);
  };

  // 1. Mount active theme
  mountTheme();

  // 2. Mount atomic modules
  if (CONFIG.modules.analytics) {
    loadJs('nb-mod-analytics', 'modules/analytics.js');
  }
  if (CONFIG.modules.quickDock) {
    loadCss('nb-mod-quick-dock-css', 'modules/quick-dock.css');
    loadJs('nb-mod-quick-dock-js', 'modules/quick-dock.js');
  }

  const destroy = () => {
    unmountTheme();
    window.NanbeiQuickDock?.destroy?.();
    window.NanbeiAnalytics?.destroy?.();
    injectedNodes.forEach((node) => node.remove());
    injectedNodes.length = 0;
    document.documentElement.classList.remove(ROOT_CLASS);
    delete window[STORE_API];
    delete window[LEGACY_API];
  };

  const api = Object.freeze({
    version: CONFIG.version,
    get theme() {
      return activeTheme;
    },
    availableThemes: Object.freeze([...CONFIG.availableThemes]),
    setTheme: mountTheme,
    destroy,
  });

  window[STORE_API] = api;
  window[LEGACY_API] = Object.freeze({ version: CONFIG.version, destroy });
})();
