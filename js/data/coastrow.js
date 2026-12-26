// 沿岸市 has its own list of offers and a separate draw after all the regular boxes.
// Extra columns store ids and small numbers only. Nothing here is added to the save format.
import { table } from './cat/row.js';

export function coastTable(type, text) {
  return table(type, text, (x) => {
    const more = { coast: true, story: true };
    for (const k of ['mount', 'band', 'plate', 'cast']) if (x[k]) more[k] = true;
    if (x.parcel) more.parcel = String(x.parcel).split(',').map((s) => {
      const [id, count] = s.split(':');
      return { id, n: count ? +count : 1 };
    });
    if (x.points) more.points = x.points.split(',');
    if (x.survey) { more.survey = x.survey; if (x.radius) more.radius = x.radius; }
    if (x.cradle) Object.assign(more, { cradle: x.cradle, relief: x.relief });
    if (x.blade) {
      const [power, reach, rest] = x.blade.split(',').map(Number);
      more.blade = { power, reach, rest };
    }
    return more;
  });
}
