/**
 * 独立原子模块：右下角「常用入口」悬浮按钮与撞色弹窗（版本 C2）
 * - 自动与 .online-service-launcher 左右齐平且避免移动端滚动抖动/重叠
 * - 自动同步顶部导航栏的订单查询、2FA、帮助中心、首页链接
 * - 自动上报点击事件至 window.NanbeiAnalytics（若已加载）
 */
(() => {
  'use strict';

  const API_NAME = 'NanbeiQuickDock';
  const DOCK_ID = 'nb-quick-dock';
  const PANEL_ID = 'nb-quick-panel';
  const BACKUP_URL = 'https://nanbei.ka8.ai/';

  window[API_NAME]?.destroy?.();

  const hasPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
  const cleanups = [];

  const ICONS = {
    grid: '<svg class="nb-dock-ico" viewBox="0 0 18 18" fill="none" aria-hidden="true"><rect x="2.25" y="2.25" width="5.5" height="5.5" rx="1.4" stroke="currentColor" stroke-width="1.7"/><rect x="10.25" y="2.25" width="5.5" height="5.5" rx="1.4" stroke="currentColor" stroke-width="1.7"/><rect x="2.25" y="10.25" width="5.5" height="5.5" rx="1.4" stroke="currentColor" stroke-width="1.7"/><rect x="10.25" y="10.25" width="5.5" height="5.5" rx="1.4" stroke="currentColor" stroke-width="1.7"/></svg>',
    caret: '<svg class="nb-dock-caret" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 10l4-4 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>',
    store: '<svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 8.5l1.3-4.3A1.5 1.5 0 0 1 5.74 3h8.52a1.5 1.5 0 0 1 1.44 1.2L17 8.5M3 8.5a2.3 2.3 0 0 0 4.6 0M3 8.5V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8.5m-9.4 0a2.3 2.3 0 0 0 4.8 0m0 0a2.3 2.3 0 0 0 4.6 0M8.5 17v-4h3v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    order: '<svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 3.5h10a1.5 1.5 0 0 1 1.5 1.5v11.5l-2.2-1.4-2.1 1.4-2.2-1.4-2.2 1.4-2.1-1.4L3.5 16.5V5A1.5 1.5 0 0 1 5 3.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 7.5h6M7 10.8h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    shield: '<svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.8l5.8 2.4v4.4c0 3.7-2.4 6.6-5.8 7.7-3.4-1.1-5.8-4-5.8-7.7V5.2L10 2.8Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 8.5v2.8m0-4.3h.01" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    help: '<svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.7"/><path d="M8.1 7.8a2 2 0 1 1 2.9 1.8c-.7.4-1 .8-1 1.6m0 2.4h.01" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    home: '<svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 9.2L10 3.8l6.5 5.4V16a1 1 0 0 1-1 1h-3.8v-4.2H8.3V17H4.5a1 1 0 0 1-1-1V9.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    flame: '<svg class="nb-panel-hot-ico" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8.7 1.4c.1 1.7-.7 2.8-1.6 3.8-.8.9-1.5 1.7-1.5 3 0 .8.4 1.5 1.1 1.9-.2-.6-.1-1.3.4-1.8.4-.4.9-.7 1.1-1.4.8.7 1.5 1.8 1.5 3.1 0 1.4-.9 2.4-2.1 2.7 2.2-.1 4.1-1.9 4.1-4.3 0-2.5-1.5-4.4-3-7Zm-.9 12.9c-2.6 0-4.6-1.9-4.6-4.5 0-1.9 1-3.3 2.1-4.5.9-1 1.7-2 1.7-3.6 0-.2.2-.3.4-.2 2.4 1.4 4.8 4.1 4.8 7.6 0 3.1-2 5.2-4.4 5.2Z"/></svg>',
    ext: '<svg class="nb-panel-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5.5 10.5L11 5m0 0H6.5M11 5v4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg class="nb-panel-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 8h8m0 0L8.8 4.8M12 8l-3.2 3.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  const findNavLink = (re) => {
    const links = document.querySelectorAll('.tokyo-nav-links a, header a, nav a');
    for (const a of links) {
      if (re.test((a.textContent || '').trim())) return a;
    }
    return null;
  };

  const findFixedAncestor = (el) => {
    let cur = el;
    while (cur && cur !== document.body) {
      if (getComputedStyle(cur).position === 'fixed') return cur;
      cur = cur.parentElement;
    }
    return null;
  };

  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

  const copyNavTarget = (targetEl, navEl) => {
    if (!navEl || !navEl.getAttribute('href')) return;
    targetEl.href = navEl.href;
    if (navEl.target === '_blank') {
      targetEl.target = '_blank';
      targetEl.rel = 'noopener noreferrer';
    } else {
      targetEl.removeAttribute('target');
      targetEl.removeAttribute('rel');
    }
  };

  const createMenuItem = ({ id, icoClass, icon, title, hot, desc, href, blank }) => {
    const a = document.createElement('a');
    a.className = 'nb-panel-item';
    a.href = href || '#';
    a.dataset.nbAction = id;
    if (blank) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    a.innerHTML =
      `<span class="nb-panel-ico ${icoClass}">${icon}</span>` +
      `<span class="nb-panel-copy">` +
      `<span class="nb-panel-label">${title}${hot ? ICONS.flame : ''}</span>` +
      `<span class="nb-panel-desc">${desc}</span>` +
      `</span>` +
      (blank ? ICONS.ext : ICONS.arrow);
    return a;
  };

  const mount = () => {
    if (!document.body) return;
    document.getElementById(DOCK_ID)?.remove();
    document.getElementById('nb-quick-bar')?.remove();

    const dock = document.createElement('div');
    dock.id = DOCK_ID;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nb-dock-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', PANEL_ID);
    if (hasPopover) btn.setAttribute('popovertarget', PANEL_ID);
    btn.innerHTML = `${ICONS.grid}<span>常用入口</span>${ICONS.caret}`;

    const panel = document.createElement('div');
    panel.id = PANEL_ID;
    if (hasPopover) panel.setAttribute('popover', 'auto');

    const head = document.createElement('div');
    head.className = 'nb-panel-head';
    head.innerHTML = '<span class="nb-panel-title">常用入口</span>';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'nb-panel-close';
    closeBtn.setAttribute('aria-label', '收起常用入口');
    closeBtn.innerHTML = ICONS.close;
    if (hasPopover) {
      closeBtn.setAttribute('popovertarget', PANEL_ID);
      closeBtn.setAttribute('popovertargetaction', 'hide');
    }
    head.appendChild(closeBtn);

    const body = document.createElement('div');
    body.className = 'nb-panel-body';

    const itemBackup = createMenuItem({
      id: 'backup_store',
      icoClass: 'nb-ico-1',
      icon: ICONS.store,
      title: '访问副店铺',
      desc: 'GPT · Apple ID · 接码 · Muse · TG会员',
      href: BACKUP_URL,
      blank: true,
    });
    const itemOrder = createMenuItem({
      id: 'order_query',
      icoClass: 'nb-ico-2',
      icon: ICONS.order,
      title: '订单查询',
      hot: true,
      desc: '凭下单联系方式自助查询订单',
      href: '/user/index/query',
    });
    const item2FA = createMenuItem({
      id: 'twofa_tool',
      icoClass: 'nb-ico-3',
      icon: ICONS.shield,
      title: '2FA 验证码生成',
      desc: '快速获取登录两步动态验证码',
      href: '#',
    });
    const itemHelp = createMenuItem({
      id: 'help_center',
      icoClass: 'nb-ico-4',
      icon: ICONS.help,
      title: '帮助中心',
      desc: '查看购买须知与常见问题解答',
      href: '/user/help/index',
    });
    const itemHome = createMenuItem({
      id: 'back_home',
      icoClass: 'nb-ico-5',
      icon: ICONS.home,
      title: '回到首页',
      desc: '返回主店铺浏览全部商品分类',
      href: '/',
    });

    const syncLinks = () => {
      copyNavTarget(itemOrder, findNavLink(/订单查询|查订单/i));
      copyNavTarget(itemHelp, findNavLink(/帮助中心|帮助/i));
      copyNavTarget(itemHome, findNavLink(/^购物$|^首页$/i) || document.querySelector('.tokyo-brand'));

      const nav2FA = findNavLink(/2fa/i);
      if (nav2FA) {
        const rawHref = nav2FA.getAttribute('href') || '';
        const shouldDelegate = !rawHref || rawHref === '#' || rawHref.startsWith('javascript:');
        item2FA.href = shouldDelegate ? '#' : nav2FA.href;
        if (nav2FA.target === '_blank') {
          item2FA.target = '_blank';
          item2FA.rel = 'noopener noreferrer';
        } else {
          item2FA.removeAttribute('target');
          item2FA.removeAttribute('rel');
        }
        item2FA.style.display = '';
        item2FA.dataset.nbDelegate = shouldDelegate ? '1' : '';
      } else {
        item2FA.style.display = 'none';
      }
    };

    let resizeObserver = null;
    let observedCs = null;

    const bindLauncherObserver = (el) => {
      if (el === observedCs) return;
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      observedCs = el;
      if (el && typeof ResizeObserver === 'function') {
        resizeObserver = new ResizeObserver(syncPosition);
        resizeObserver.observe(el);
      }
    };

    const syncPosition = () => {
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
      const cs = document.querySelector('.online-service-launcher');
      bindLauncherObserver(cs);

      let right = vw <= 767 ? 16 : 24;
      let bottom = vw <= 767 ? 96 : 88;
      let width = 0;
      let minBottom = 72;

      if (cs) {
        const stC = getComputedStyle(cs);
        const cw = cs.offsetWidth;
        const ch = cs.offsetHeight;
        if (stC.display !== 'none' && stC.visibility !== 'hidden' && cw > 0 && ch > 0) {
          const fx = findFixedAncestor(cs);
          const stF = fx ? getComputedStyle(fx) : stC;
          const cr = parseFloat(stF.right);
          const cbm = parseFloat(stF.bottom);
          const mb = parseFloat(stF.marginBottom) || 0;
          const mr = parseFloat(stF.marginRight) || 0;
          const r = cs.getBoundingClientRect();
          let extraBottom = 0;
          let extraRight = 0;
          if (fx && fx !== cs) {
            const fr = fx.getBoundingClientRect();
            extraBottom = Math.max(0, fr.bottom - r.bottom);
            extraRight = Math.max(0, fr.right - r.right);
          }
          right = fx && Number.isFinite(cr) ? cr + mr + extraRight : vw - r.right;
          bottom = (fx && Number.isFinite(cbm) ? cbm + mb + extraBottom : vh - r.bottom) + ch + 12;
          width = cw;
          minBottom = ch + 24;
        }
      }

      const bw = width || btn.offsetWidth || 116;
      const bh = btn.offsetHeight || 44;
      right = clamp(right, 8, vw - bw - 8);
      bottom = clamp(bottom, minBottom, vh - bh - 16);

      dock.style.setProperty('--nb-dock-right', `${right.toFixed(1)}px`);
      dock.style.setProperty('--nb-dock-bottom', `${Math.round(bottom)}px`);
      dock.style.setProperty('--nb-dock-w', width >= 88 ? `${width.toFixed(1)}px` : 'auto');

      const panelBottom = clamp(bottom + bh + 10, 64, vh - 120);
      dock.style.setProperty('--nb-panel-right', `${right.toFixed(1)}px`);
      dock.style.setProperty('--nb-panel-bottom', `${Math.round(panelBottom)}px`);
      dock.style.setProperty('--nb-panel-maxh', `${Math.max(160, Math.round(vh - panelBottom - 12))}px`);
    };

    const hidePanel = () => {
      if (hasPopover) {
        try {
          if (panel.matches(':popover-open')) panel.hidePopover();
        } catch {
          // Ignore browsers where hidePopover throws on already-closed state
        }
      } else {
        panel.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    };

    item2FA.addEventListener('click', (e) => {
      window.NanbeiAnalytics?.track?.('quick_dock_click', { action: 'twofa_tool' });
      const nav2FA = findNavLink(/2fa/i);
      if (item2FA.dataset.nbDelegate === '1' && nav2FA) {
        e.preventDefault();
        hidePanel();
        nav2FA.click();
        return;
      }
      hidePanel();
    });

    [itemBackup, itemOrder, itemHelp, itemHome].forEach((el) => {
      el.addEventListener('click', () => {
        window.NanbeiAnalytics?.track?.('quick_dock_click', { action: el.dataset.nbAction });
        hidePanel();
      });
    });

    body.append(itemBackup, itemOrder, item2FA, itemHelp, itemHome);
    panel.append(head, body);
    dock.append(btn, panel);
    document.body.appendChild(dock);

    if (hasPopover) {
      panel.addEventListener('beforetoggle', () => syncLinks());
      panel.addEventListener('toggle', (e) => {
        btn.setAttribute('aria-expanded', String(e.newState === 'open'));
      });
    } else {
      const onBtnClick = () => {
        const open = !panel.classList.contains('is-open');
        if (open) syncLinks();
        panel.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      };
      const onDocClick = (e) => {
        if (!dock.contains(e.target)) hidePanel();
      };
      const onKeyDown = (e) => {
        if (e.key === 'Escape') {
          hidePanel();
          btn.focus();
        }
      };
      btn.addEventListener('click', onBtnClick);
      closeBtn.addEventListener('click', hidePanel);
      document.addEventListener('click', onDocClick);
      document.addEventListener('keydown', onKeyDown);
      cleanups.push(() => {
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onKeyDown);
      });
    }

    let lastWidth = document.documentElement.clientWidth || window.innerWidth;
    const onResize = () => {
      const nextWidth = document.documentElement.clientWidth || window.innerWidth;
      if (nextWidth !== lastWidth) {
        lastWidth = nextWidth;
        syncPosition();
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', syncPosition, { passive: true });
    window.addEventListener('load', syncPosition, { once: true });
    cleanups.push(() => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', syncPosition);
      window.removeEventListener('load', syncPosition);
      if (resizeObserver) resizeObserver.disconnect();
    });

    if (typeof MutationObserver === 'function') {
      const mo = new MutationObserver(() => {
        const el = document.querySelector('.online-service-launcher');
        if (el !== observedCs) syncPosition();
      });
      mo.observe(document.body, { childList: true });
      cleanups.push(() => mo.disconnect());
    }

    syncLinks();
    syncPosition();
    const t1 = setTimeout(() => {
      syncLinks();
      syncPosition();
    }, 300);
    const t2 = setTimeout(() => {
      syncLinks();
      syncPosition();
    }, 1500);
    cleanups.push(() => {
      clearTimeout(t1);
      clearTimeout(t2);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }

  const destroy = () => {
    cleanups.forEach((fn) => fn());
    cleanups.length = 0;
    document.getElementById(DOCK_ID)?.remove();
    delete window[API_NAME];
  };

  window[API_NAME] = Object.freeze({ version: '1.0.0', destroy });
})();
