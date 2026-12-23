(() => {
  const stars = document.querySelectorAll('#sky button[data-star]');
  const lines = document.getElementById('lines');
  const status = document.getElementById('status');
  const reset = document.getElementById('reset');
  let previous = null;
  let moves = 0;

  function announce() {
    status.textContent = moves === stars.length
      ? 'Constellation complete! Start over to play again.'
      : 'Player ' + (moves % 2 + 1) + ' · Choose a star';
  }

  for (const star of stars) {
    star.addEventListener('click', () => {
      // Preserve keyboard focus so both players can inspect the completed path.
      if (star.dataset.player) return;
      const player = String(moves % 2 + 1);
      const number = Number(star.dataset.star) + 1;
      star.dataset.player = player;
      star.setAttribute('aria-disabled', 'true');
      star.setAttribute('aria-label', 'Star ' + number + ', player ' + player + ', move ' + (moves + 1));
      if (previous) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', previous.dataset.x);
        line.setAttribute('y1', previous.dataset.y);
        line.setAttribute('x2', star.dataset.x);
        line.setAttribute('y2', star.dataset.y);
        line.dataset.player = player;
        lines.append(line);
      }
      previous = star;
      moves++;
      announce();
    });
  }

  reset.addEventListener('click', () => {
    previous = null;
    moves = 0;
    lines.replaceChildren();
    for (const star of stars) {
      delete star.dataset.player;
      star.removeAttribute('aria-disabled');
      star.setAttribute('aria-label', 'Star ' + (Number(star.dataset.star) + 1));
    }
    announce();
    stars[0].focus();
  });
  announce();
})();
