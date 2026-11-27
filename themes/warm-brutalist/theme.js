/**
 * 主题模块：warm-brutalist（暖纸新粗野主义）
 * 挂载/卸载该主题专属的根节点类名与交互钩子
 */
(() => {
  'use strict';

  const THEME_NAME = 'warm-brutalist';
  const ROOT_CLASS = 'nb-polish';

  const mount = () => {
    document.documentElement.classList.add(ROOT_CLASS);
  };

  const destroy = () => {
    document.documentElement.classList.remove(ROOT_CLASS);
  };

  window.NanbeiThemes = window.NanbeiThemes || {};
  window.NanbeiThemes[THEME_NAME] = Object.freeze({
    name: THEME_NAME,
    mount,
    destroy,
  });

  mount();
})();
