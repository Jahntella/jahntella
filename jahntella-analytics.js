(() => {
  // Set this meta tag to the site's public GA4 measurement ID to enable reporting.
  const id = document.querySelector('meta[name="jahntella-ga4"]')?.content.trim() || '';
  if (!/^G-[A-Z0-9]+$/.test(id)) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(tag);
  gtag('js', new Date());
  gtag('config', id, {allow_google_signals: false, allow_ad_personalization_signals: false});

  // Only count forward playback on the current music track. Seeking adds no time.
  let current;
  document.addEventListener('timeupdate', event => {
    const audio = event.target;
    const radio = window.jahntellaAppRadio;
    if (!radio || audio !== radio.getCurrentAudio()) return;
    const key = radio.getCurrentKey();
    const now = performance.now();
    const position = audio.currentTime;
    if (!current || current.audio !== audio || current.key !== key) {
      current = {audio, key, now, position, seconds: 0, counted: false};
      return;
    }
    const elapsed = (now - current.now) / 1000;
    const advanced = position - current.position;
    current.now = now;
    current.position = position;
    if (current.counted || audio.paused || audio.seeking || advanced <= 0 || advanced > elapsed * audio.playbackRate + .25) return;
    current.seconds += Math.min(elapsed, advanced / audio.playbackRate);
    if (current.seconds < 10) return;
    current.counted = true;
    gtag('event', 'song_play', {song_key: key, seconds_listened: 10});
  }, true);
  document.addEventListener('seeking', event => {
    if (current?.audio === event.target) {
      current.position = event.target.currentTime;
      current.now = performance.now();
    }
  }, true);
  window.addEventListener('jahntella:playbackstate', event => {
    if (current && current.key !== event.detail?.key) current = undefined;
  });
})();
