(() => {
  const videos = [...document.querySelectorAll('video')];
  for (const video of videos) {
    video.addEventListener('play', () => {
      for (const other of videos) {
        if (other !== video) other.pause();
      }
    });
  }

  for (const button of document.querySelectorAll('[data-share]')) {
    button.addEventListener('click', async () => {
      const status = button.closest('article').querySelector('.share-status');
      const url = new URL('/mini-dramas/' + button.dataset.share + '/', location.origin).href;
      status.replaceChildren();
      try {
        if (navigator.share) await navigator.share({title: button.dataset.title + ' | Jahntella', url});
        else {
          await navigator.clipboard.writeText(url);
          status.textContent = 'Link copied.';
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        const field = document.createElement('input');
        field.readOnly = true;
        field.value = url;
        field.setAttribute('aria-label', 'Link to copy');
        status.append(field);
        field.select();
      }
    });
  }
})();
