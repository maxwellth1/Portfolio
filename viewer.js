// Click any image marked data-zoom to open it full screen with zoom and pan.
(() => {
  const images = document.querySelectorAll('img[data-zoom]');
  if (!images.length || typeof HTMLDialogElement === 'undefined') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', 'Image viewer');
  dialog.innerHTML =
    '<div class="viewer-bar"><span class="viewer-title"></span>' +
    '<button type="button" data-act="out" aria-label="Zoom out">−</button>' +
    '<button type="button" data-act="fit">Fit</button>' +
    '<button type="button" data-act="full">100%</button>' +
    '<button type="button" data-act="in" aria-label="Zoom in">+</button>' +
    '<button type="button" data-act="close" aria-label="Close">Close</button></div>' +
    '<div class="viewer-stage"><img alt=""></div>';
  document.body.appendChild(dialog);

  const stage = dialog.querySelector('.viewer-stage');
  const view = stage.querySelector('img');
  const title = dialog.querySelector('.viewer-title');
  let scale = 1, natW = 0;

  const setScale = (s) => {
    scale = Math.min(4, Math.max(0.1, s));
    view.style.width = Math.round(natW * scale) + 'px';
  };
  const fit = () => {
    const natH = view.naturalHeight || natW * 0.6;
    setScale(Math.min((stage.clientWidth - 32) / natW, (stage.clientHeight - 32) / natH, 1.5));
  };

  const open = (img) => {
    const cap = img.closest('figure')?.querySelector('figcaption');
    title.textContent = (cap?.querySelector('strong') || cap)?.textContent.replace(/\.$/, '') || img.alt;
    view.alt = img.alt;
    view.classList.toggle('invert', !!img.closest('.invert'));
    view.onload = () => { natW = view.naturalWidth || 1600; fit(); };
    view.src = img.currentSrc || img.src;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  };

  dialog.addEventListener('close', () => { document.body.style.overflow = ''; view.removeAttribute('src'); });
  dialog.addEventListener('click', (e) => {
    const act = e.target.dataset?.act;
    if (act === 'close') dialog.close();
    else if (act === 'in') setScale(scale * 1.25);
    else if (act === 'out') setScale(scale / 1.25);
    else if (act === 'fit') fit();
    else if (act === 'full') setScale(1);
    else if (e.target === stage) dialog.close();
  });

  images.forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.addEventListener('click', () => open(img));
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
    });
  });

  // Drag to pan, Ctrl/⌘ + wheel or pinch to zoom.
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.target !== view) return;
    drag = { x: e.clientX, y: e.clientY, l: stage.scrollLeft, t: stage.scrollTop };
    stage.classList.add('dragging');
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    stage.scrollLeft = drag.l - (e.clientX - drag.x);
    stage.scrollTop = drag.t - (e.clientY - drag.y);
  });
  const end = () => { drag = null; stage.classList.remove('dragging'); };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    setScale(scale * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
  }, { passive: false });
})();
