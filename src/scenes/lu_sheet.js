// lu_sheet.js: the Lumen cast sheet (lumen.html on main): one world a second, each filling the frame.
const LU_SHEET = [['luVishnu', 'VISHNU (BhP 2.2.8)'], ['luBrahmanda', 'A UNIVERSE (BRAHMANDA)'], ['luMilkyWay', 'THE MILKY WAY'], ['luSolar', 'THE SUN'], ['luGlobe', 'THE EARTH'], ['luIndia', 'BHARAT AT NIGHT'], ['luTown', 'A TOWN FROM ABOVE'], ['luGirl', 'A GIRL PRAYING'], ['luHeart', 'THE LOTUS OF THE HEART']];
LU_SHEET.forEach(([fn, label], i) => SHOTS.push({ a: i, b: i + 1, draw(c, u, t) {
  luFrameWorld(c, (c, o) => window[fn](c, { ...o, P: 30 }), t);
  luSmall(c, label, 540, 1560, { size: 34, a: .95, weight: 700, spacing: 5 });
} }));
