import assert from 'node:assert/strict';
import {test} from 'node:test';
import {businessDay,internalPath,leagueProgress} from '../lib/journey.ts';

test('keep internal search links and reject external, ambiguous or invalid destinations',()=>{
  assert.equal(internalPath('/search?f=saved'),'/search?f=saved');
  for(const path of ['//example.org','/\\example.org','/%2Fexample.org','/a/..//example.org','/%00','/%zz',null]){
    assert.equal(internalPath(path),'/panel');
  }
});
test('Tehran midnight begins the next seller day independent of browser zone',()=>{
  assert.notEqual(businessDay(new Date('2026-01-01T20:29:59Z')),businessDay(new Date('2026-01-01T20:30:00Z')));
  assert.equal(businessDay(new Date('invalid')),null);
});
test('league progress advances on exact thresholds and caps at the final league',()=>{
  assert.equal(leagueProgress(199).remaining,1);
  assert.equal(leagueProgress(200).name,'نخلستان');
  assert.equal(leagueProgress(200).percent,0);
  assert.equal(leagueProgress(2500).percent,100);
});
