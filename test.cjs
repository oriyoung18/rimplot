const { test } = require('node:test');
const assert = require('node:assert/strict');
const { locate, tally, valid, csv } = require('./court.js');

test('line shots and corner threes on both sides', () => {
  for (const [x,y] of [[3,5],[47,6],[25,29]]) assert.equal(locate(x,y).points, 2);
  for (const [x,y] of [[2.99,5],[47.01,6],[25,29.01]]) assert.equal(locate(x,y).points, 3);
});
test('the region between the two corners is not behind the arc', () => {
  assert.equal(locate(3.1,0).points, 2);
  assert.equal(locate(25,5.25).zone, 0);
  assert.equal(locate(26,16).zone, 1);
  assert.equal(locate(10,18).zone, 2);
});
test('zones partition the session', () => {
  const shots = [{x:25,y:4,hit:true},{x:1,y:5,hit:true},{x:29,y:34,hit:false}];
  const t = tally(shots);
  assert.deepEqual([t.made,t.points,t.made3,t.threes],[2,5,1,2]);
  assert.equal(t.zones.reduce((n,z) => n + z.attempts, 0), shots.length);
  assert.equal(csv(shots).split('\r\n').length,4);
});
test('zero attempts and corrupt storage are safe', () => {
  assert.equal(tally([]).points,0);
  assert.ok(!valid({x:51,y:3,hit:true}));
  assert.ok(!valid({x:20,y:NaN,hit:true}));
  assert.ok(!valid({x:4,y:4,hit:1}));
});
