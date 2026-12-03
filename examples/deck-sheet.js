const { solidCount } = require('../bitmap.js');

const tri = { name: 'tri', w: 40, h: 40, kind: 'path', pts: [[2, 2], [12, 2], [2, 8]] };
const quad = { name: 'quad', w: 40, h: 40, kind: 'path', pts: [[2, 2], [10, 4], [8, 10], [3, 8]] };
const turn = { name: 'turn', w: 40, h: 40, kind: 'turn', at: [16, 16], angle: Math.PI / 6, rect: [-4, -2, 8, 4] };
const zoom = { name: 'zoom', w: 40, h: 40, kind: 'zoom', scale: 1.5, rect: [1, 1, 4, 2] };

function line(spec) {
  if (typeof solidCount !== 'function') {
    console.log(spec.name + ' solid missing');
    return;
  }
  console.log(spec.name + ' ' + solidCount(spec));
}

line(tri);
line(quad);
line(turn);
line(zoom);
