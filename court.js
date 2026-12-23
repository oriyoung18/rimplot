'use strict';

// Coordinates are feet from the top-left corner of a 50 × 47 ft half court.
const Court = (() => {
  const zones = ['At the rim', 'Paint', 'Midrange', 'Corner 3', 'Above the break'];
  const cornerEnd = 5.25 + Math.sqrt(23.75 ** 2 - 22 ** 2);

  function locate(x, y) {
    const dx = Math.abs(x - 25);
    const distance = Math.hypot(dx, y - 5.25);
    // A foot on the line counts for two.
    const three = y <= cornerEnd ? dx > 22 : distance > 23.75;
    const zone = three ? (y <= cornerEnd ? 3 : 4)
      : distance <= 4 ? 0 : dx <= 8 && y <= 19 ? 1 : 2;
    return { zone, distance, points: three ? 3 : 2 };
  }

  function valid(shot) {
    return shot && Number.isFinite(shot.x) && shot.x >= 0 && shot.x <= 50 &&
      Number.isFinite(shot.y) && shot.y >= 0 && shot.y <= 47 && typeof shot.hit === 'boolean';
  }

  function tally(shots) {
    const result = { attempts: shots.length, made: 0, points: 0, threes: 0, made3: 0,
      zones: zones.map(name => ({ name, made: 0, attempts: 0 })) };
    for (const { x, y, hit } of shots) {
      const { zone, points } = locate(x, y);
      result.zones[zone].attempts++;
      if (points === 3) result.threes++;
      if (hit) {
        result.zones[zone].made++;
        result.made++;
        result.points += points;
        if (points === 3) result.made3++;
      }
    }
    return result;
  }

  function csv(shots) {
    return ['attempt,x_ft,y_ft,distance_ft,zone,result,points', ...shots.map((s, i) => {
      const { zone, distance, points } = locate(s.x, s.y);
      return [i + 1, s.x, s.y, distance.toFixed(2), zones[zone], s.hit ? 'made' : 'missed',
        s.hit ? points : 0].join(',');
    })].join('\r\n');
  }
  return { locate, tally, valid, csv };
})();
if (typeof module !== 'undefined') module.exports = Court;
