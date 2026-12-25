import { getLanguage } from '../data/content.js';
import { APP_VERSION, getReleaseNotes } from '../data/releaseNotes.js';

let versionOverride = null;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function versionLabel() {
  return `v${versionOverride || APP_VERSION}`;
}

/**
 * Ana ekranın sağ altındaki "Sürüm Notları" alanı ve tüm notları gösteren pencere.
 * İçerik `src/data/releaseNotes.js` verisinden üretilir; dil değişince yeniden çizilir.
 */
export function initReleaseNotes() {
  const preview = document.getElementById('title-notes');
  const highlightList = document.getElementById('title-notes-list');
  const previewVersion = document.getElementById('title-notes-ver');
  const modal = document.getElementById('notes-screen');
  const notesBody = document.getElementById('notes-body');
  const notesDate = document.getElementById('notes-date');
  const notesVersion = document.getElementById('notes-ver');
  if (!preview || !highlightList) return null;

  const render = () => {
    const lang = getLanguage() === 'en' ? 'en' : 'tr';
    const notes = getReleaseNotes(lang);

    if (previewVersion) previewVersion.textContent = versionLabel();
    if (notesVersion) notesVersion.textContent = versionLabel();
    if (notesDate) notesDate.textContent = notes.date;

    highlightList.replaceChildren(
      ...notes.highlights.map((item) => {
        const li = el('li', 'title-note-item');
        li.append(el('span', 'title-note-title', item.title), el('span', 'title-note-text', item.text));
        return li;
      }),
    );

    if (notesBody) {
      const fragment = document.createDocumentFragment();
      for (const section of notes.sections) {
        const wrap = el('section', 'notes-section');
        wrap.append(el('h3', 'notes-section-title', section.heading));
        const ul = el('ul', 'notes-list');
        for (const item of section.items) {
          const li = el('li', 'notes-item');
          li.append(el('strong', null, item.title), document.createTextNode(item.text));
          ul.append(li);
        }
        wrap.append(ul);
        fragment.append(wrap);
      }
      notesBody.replaceChildren(fragment);
    }
  };

  const isOpen = () => !!modal && !modal.classList.contains('hidden');
  const open = () => {
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.querySelector('#notes-close')?.focus({ preventScroll: true });
  };
  const close = () => {
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    document.getElementById('btn-notes')?.focus({ preventScroll: true });
  };

  document.getElementById('btn-notes')?.addEventListener('click', open);
  document.getElementById('notes-close')?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && isOpen()) {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    },
    true,
  );

  render();

  // Paketli uygulamada gerçek sürümü göster; tarayıcıda derleme sabiti kullanılır.
  window.desktop
    ?.info?.()
    .then((info) => {
      if (!info?.version) return;
      versionOverride = info.version;
      render();
    })
    .catch(() => {
      /* sürüm bilgisi isteğe bağlı */
    });

  // Dil değişimini izle: applyStaticI18n <html lang> özniteliğini günceller.
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(render).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang'],
    });
  }

  return { render, open, close, isOpen };
}
