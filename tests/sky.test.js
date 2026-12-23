import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script = readFileSync(new URL('../features/sky/game.js', import.meta.url), 'utf8');

function play() {
  const button = dataset => ({
    dataset, attrs: {},
    addEventListener(event, fn) { this[event] = fn; },
    setAttribute(name, value) { this.attrs[name] = value; },
    removeAttribute(name) { delete this.attrs[name]; },
    focus() { this.focused = true; }
  });
  const stars = Array.from({length: 12}, (_, i) =>
    button({star: String(i), x: String(i * 7), y: String(i + 1)}));
  const lines = [];
  const controls = {
    reset: button({}), status: {},
    lines: {append: line => lines.push(line), replaceChildren: () => { lines.length = 0; }}
  };
  runInNewContext(script, {document: {
    querySelectorAll(selector) {
      assert.equal(selector, '#sky button[data-star]');
      return stars;
    },
    getElementById: id => controls[id],
    createElementNS(ns, name) {
      assert.equal(ns, 'http://www.w3.org/2000/svg');
      assert.equal(name, 'line');
      return button({});
    }
  }});
  return {stars, lines, status: controls.status, reset: controls.reset};
}

test('stars alternate, reject repeat moves and connect in play order', () => {
  const {stars, lines, status} = play();
  assert.match(status.textContent, /Player 1/);
  stars[4].click();
  stars[4].click();
  assert.equal(lines.length, 0);
  assert.equal(stars[4].attrs['aria-disabled'], 'true');
  assert.match(stars[4].attrs['aria-label'], /Star 5, player 1, move 1/);
  assert.match(status.textContent, /Player 2/);
  stars[1].click();
  assert.deepEqual(lines[0].attrs, {x1: '28', y1: '5', x2: '7', y2: '2'});
  assert.equal(lines[0].dataset.player, '2');
  stars[9].click();
  assert.deepEqual(lines[1].attrs, {x1: '7', y1: '2', x2: '63', y2: '10'});
  assert.equal(lines[1].dataset.player, '1');
});

test('finishing and restarting clear every move, including a partial round', () => {
  const {stars, lines, status, reset} = play();
  for (const star of stars) star.click();
  assert.equal(lines.length, 11);
  assert.match(status.textContent, /complete/);
  reset.click();
  assert.equal(lines.length, 0);
  assert.ok(stars[0].focused);
  assert.ok(stars.every(s => !s.dataset.player && !s.attrs['aria-disabled']));
  assert.equal(stars[11].attrs['aria-label'], 'Star 12');
  stars[3].click();
  assert.equal(lines.length, 0);
  assert.equal(stars[3].dataset.player, '1');
  reset.click();
  assert.match(status.textContent, /Player 1/);
  assert.equal(stars[3].dataset.player, undefined);
});
