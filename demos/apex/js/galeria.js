/* APEX — Galeria institucional / V17 */
(() => {
  const dialog = document.getElementById('gallery-dialog');
  const dialogImage = document.getElementById('gallery-dialog-image');
  const closeButton = dialog?.querySelector('.gallery-dialog-close');
  if (!dialog || !dialogImage || !closeButton) return;

  document.querySelectorAll('[data-gallery-image]').forEach((item) => {
    item.addEventListener('click', () => {
      dialogImage.src = item.dataset.galleryImage;
      dialogImage.alt = item.dataset.galleryAlt || '';
      if (typeof dialog.showModal === 'function') dialog.showModal();
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
