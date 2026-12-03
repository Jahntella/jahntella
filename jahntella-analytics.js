(() => {
  const gtag = window.gtag;
  if (typeof gtag !== 'function') return;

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
    gtag('event', 'song_play', {send_to: 'G-4JS7ZF0WVM', song_key: key, seconds_listened: 10});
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
