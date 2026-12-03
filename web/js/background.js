// Stops every video when the app goes into the background (switching apps, locking the phone,
// going to the home screen), so clips never keep playing out of sight. Nothing resumes on its own:
// tap play again when you come back.

function pauseEverything() {
  // Clip pages, Vlipsy clips and gallery previews all use plain <video> tags.
  document.querySelectorAll('video, audio').forEach((m) => { try { if (!m.paused) m.pause(); } catch (_) {} });
  // The YouTube trimming player lives in an iframe; ask it to pause through YouTube's player API.
  document.querySelectorAll('iframe').forEach((f) => {
    if (!/youtube(-nocookie)?\.com\/embed/.test(f.src || '')) return;
    try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*'); } catch (_) {}
  });
  // Tell the phone nothing is playing, so the lock screen / notification controls go away.
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.playbackState = 'paused';
      navigator.mediaSession.metadata = null;
      ['play', 'pause', 'seekbackward', 'seekforward', 'previoustrack', 'nexttrack'].forEach((a) => {
        try { navigator.mediaSession.setActionHandler(a, null); } catch (_) {}
      });
    } catch (_) {}
  }
}

export function pauseWhenHidden() {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pauseEverything(); });
  window.addEventListener('pagehide', pauseEverything);
  document.addEventListener('freeze', pauseEverything);
}
