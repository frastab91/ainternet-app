import {openStorage} from './storage.js';
import {createEngine} from './engine.js';
export * from './engine.js';
export function createCore(path = 'data/community.sqlite', clock = Date.now, repo = '') {
  return createEngine(openStorage(path,clock),clock,repo);
}
