import { applyStaticI18n } from '../data/content.js';

/**
 * Masaüstü (Electron) özel pencere çubuğu.
 *
 * Çubuk HTML/CSS ile çizilir; bu modül yalnızca pencere düğmelerini ana sürece
 * bağlar ve simge durumu / ekranı kaplama / tam ekran / odak durumunu yansıtır.
 * Tarayıcıda `window.desktop` bulunmadığından hiçbir şey yapmaz.
 */
export function initTitlebar() {
  if (!window.desktop?.isDesktop) return null;

  const bar = document.getElementById('titlebar');
  const controls = window.desktop.windowControls;
  if (!bar || !controls) return null;

  document.documentElement.classList.add('is-desktop');
  document.body.classList.add('has-titlebar');

  const minBtn = document.getElementById('tb-min');
  const maxBtn = document.getElementById('tb-max');
  const closeBtn = document.getElementById('tb-close');
  const versionEl = document.getElementById('tb-version');

  minBtn?.addEventListener('click', () => {
    void controls.minimize();
  });
  maxBtn?.addEventListener('click', () => {
    void controls.toggleMaximize();
  });
  closeBtn?.addEventListener('click', () => {
    void controls.close();
  });

  let lastKey = '';
  const renderState = (state) => {
    if (!state) return;
    const key = `${state.maximized ? 1 : 0}${state.fullscreen ? 1 : 0}${state.focused ? 1 : 0}`;
    if (key === lastKey) return;
    lastKey = key;

    document.body.classList.toggle('win-maximized', !!state.maximized);
    document.body.classList.toggle('win-fullscreen', !!state.fullscreen);
    document.body.classList.toggle('win-blurred', !state.focused);

    if (maxBtn) {
      const labelKey = state.maximized ? 'ui.titlebar.restore' : 'ui.titlebar.maximize';
      maxBtn.dataset.i18nTitle = labelKey;
      maxBtn.dataset.i18nAria = labelKey;
    }
    applyStaticI18n(bar);
  };

  controls.onState(renderState);
  controls
    .getState()
    .then(renderState)
    .catch(() => {
      /* durum alınamazsa varsayılan görünüm kalır */
    });

  window.desktop
    .info?.()
    .then((info) => {
      if (versionEl && info?.version) versionEl.textContent = `v${info.version}`;
    })
    .catch(() => {
      /* sürüm etiketi isteğe bağlı */
    });

  return { renderState };
}
