// Save a Blob under a page-derived filename.

export function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  anchor.setAttribute('data-ap-ignore', '');
  anchor.style.display = 'none';
  // Keep host-page click handlers from interfering with the synthetic download click.
  anchor.addEventListener('click', (event) => event.stopPropagation());
  const parent = document.body || document.documentElement;
  parent.appendChild(anchor);
  anchor.click();
  setTimeout(() => {
    try {
      anchor.remove();
    } catch {
      // ignore
    }
  }, 1500);
  // Keep the object URL alive briefly so browsers can finish reading it.
  setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }, 60000);
}
