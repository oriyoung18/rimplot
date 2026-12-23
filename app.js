'use strict';
const $ = id => document.getElementById(id);
const key = 'rimplot.session.1';
const example = [
  [2,4,1],[1.6,8,0],[3.9,19,1],[8,25,0],[12,28,1],[23,33,0],[28,32,1],
  [32,31,0],[40,27,1],[44,23,0],[46,19,0],[48,11,1],[48,6,1],[9,13,0],
  [15,21,1],[21,17,0],[19,12,1],[24,8,1],[28,7,1],[25,6,0],[23,4,1],
  [27,4,1],[35,10,0],[39,19,1],[29,13,1],[31,17,0],[25,20,1],[15,27,0]
].map(([x,y,hit]) => ({x,y,hit: Boolean(hit)}));

let personal = [];
let sample = true;
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(data) && data.every(Court.valid)) {
    personal = data;
    sample = false;
  }
} catch { /* Storage is optional. */ }
let made = true;
const shots = () => sample ? example : personal;
const pct = (n, d) => d ? (100 * n / d).toFixed(1) + '%' : '—';

function draw(message) {
  const all = shots();
  const t = Court.tally(all);
  $('mode').textContent = sample ? 'Practice / Sample' : 'Practice / My session';
  $('switch').textContent = sample ? (personal.length ? 'My session →' : 'Start my session →') : 'View sample';
  $('saved').textContent = sample ? 'Sample · edits are temporary' : 'Saved on this device';
  if (!sample) {
    try { localStorage.setItem(key, JSON.stringify(personal)); }
    catch { $('saved').textContent = 'Storage unavailable'; }
  }
  $('undo').disabled = $('export').disabled = $('clear').disabled = !all.length;
  $('dots').innerHTML = all.map(({x,y,hit}) => hit
    ? `<circle cx="${x}" cy="${y}" r=".65" fill="#19362b" stroke="white" stroke-width=".19"/>`
    : `<path d="M${x-.52} ${y-.52}l1.04 1.04m0-1.04l-1.04 1.04" stroke="#b32815" stroke-width=".37" stroke-linecap="round"/>`
  ).join('');
  $('fg').innerHTML = `<strong>${pct(t.made,t.attempts)}</strong> ${t.made} / ${t.attempts}`;
  $('numbers').innerHTML = [['Points', t.points], ['3-pointers', t.made3 + '/' + t.threes],
    ['Pts / shot', t.attempts ? (t.points / t.attempts).toFixed(2) : '—']]
    .map(([label, value]) => `<div>${label}<b>${value}</b></div>`).join('');
  $('zones').innerHTML = t.zones.map(z => `<div class="row">${z.name}
    <small>${z.made} / ${z.attempts}</small><b>${pct(z.made,z.attempts)}</b></div>
    <div class="bar"><div style="width:${100*z.made/(z.attempts||1)}%"></div></div>`).join('');
  if (message) $('status').textContent = message;
}

function choose(hit) {
  made = hit;
  $('make').setAttribute('aria-pressed', String(hit));
  $('miss').setAttribute('aria-pressed', String(!hit));
}
function record(x, y) {
  const shot = { x: +x.toFixed(2), y: +y.toFixed(2), hit: made };
  if (!Court.valid(shot)) return;
  shots().push(shot);
  const {distance,points} = Court.locate(shot.x,shot.y);
  draw(`${made ? 'Made' : 'Missed'} a ${points}-pointer from ${distance.toFixed(1)} ft.`);
}
$('make').onclick = () => choose(true);
$('miss').onclick = () => choose(false);
$('court').onclick = e => {
  const point = new DOMPoint(e.clientX,e.clientY).matrixTransform($('court').getScreenCTM().inverse());
  record(point.x,point.y);
};
$('court').onkeydown = e => {
  const dir = {ArrowRight:[1,0], ArrowLeft:[-1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[e.key];
  const aim = $('aim');
  const x = +aim.getAttribute('cx'), y = +aim.getAttribute('cy');
  if (dir) {
    e.preventDefault();
    aim.setAttribute('cx',Math.max(0,Math.min(50,x+dir[0])));
    aim.setAttribute('cy',Math.max(0,Math.min(47,y+dir[1])));
  } else if (e.key === 'Enter') record(x,y);
  else if (['m','x'].includes(e.key.toLowerCase())) choose(e.key.toLowerCase() === 'm');
};
$('undo').onclick = () => { shots().pop(); draw('Last attempt removed.'); };
$('clear').onclick = () => {
  if (confirm('Clear all shots in this ' + (sample ? 'sample' : 'session') + '?')) {
    shots().length = 0;
    draw('Chart cleared.');
  }
};
$('switch').onclick = () => {
  sample = !sample;
  draw(sample ? 'Sample data. Your session is separate.' : 'Tap the floor to log your shots.');
};
$('export').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([Court.csv(shots())],{type:'text/csv'}));
  link.download = sample ? 'rimplot-sample.csv' : 'rimplot.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
draw();
