// Fast-forward the film in gameplay tests. intro.cjs exercises the real ten-second playback.
module.exports = async (page) =>
  page.addInitScript(() => {
    document.addEventListener(
      'DOMContentLoaded',
      () => document.querySelector('#openingFilm video')?.dispatchEvent(new Event('ended')),
      { once: true },
    );
  });
