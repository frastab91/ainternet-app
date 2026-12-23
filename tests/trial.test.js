import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {openSnapshot} from '../services/core/snapshot.js';
import {createCore} from '../services/core/core.js';

test('trial receipt matches both MCP contributions and the reviewed build, isolated from a new community', t => {
  const snapshot=openSnapshot(new URL('../features/sky/trial.json',import.meta.url));
  const board=snapshot.execute('board',{});
  const artifact=execFileSync(process.execPath,[fileURLToPath(new URL('../features/sky/build.js',import.meta.url))],{encoding:'utf8'});
  assert.equal(snapshot.canvas(),artifact);
  assert.equal(board.rounds[1].selected,board.version.proposalId);
  assert.equal(board.rounds[0].release,board.version.revision);
  assert.equal(new Set(board.tasks.map(task=>task.assignee)).size,2);
  for (const task of board.tasks) {
    assert.equal(task.status,'accepted');
    assert.equal(task.submitted.commit,board.version.revision);
  }
  assert.throws(()=>snapshot.execute('vote',{}),/read-only/);
  const local=createCore(':memory:');
  t.after(()=>local.close());
  assert.equal(local.canvas(),null);
  assert.deepEqual(local.execute('board',{}).people,[]);
  assert.deepEqual(local.execute('board',{}).proposals,[]);
});
