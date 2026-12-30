// aaru_cover.js: the cover of reel/aarushi: the phone, and the question. Everything that matters sits inside the 3:4 grid crop (y 240–1680).
LOOK.bloom = .05; LOOK.vignette = .3; LOOK.grain = .05;
PLATES.dir = 'out/aaru_plates'; PLATES.last = 9999;
const IM = plateImage(1.2);
SHOTS.push({ a: 0, b: 99, draw(c) {
  c.save(); c.translate(540, 640); c.scale(1.0, 1.0); c.translate(-540, -640); c.drawImage(IM, 0, -40, W, H); c.restore(); band(c, 960, 1760, .92);
  c.save(); c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [s, y, f, col] of [['वो मर चुका था।', 1160, 96, '#FFFFFF'], ['तो फ़ोन', 1318, 160, '#FFD23F'], ['किसने उठाया?', 1498, 140, '#FFD23F']]) { c.font = `800 ${f}px Poppins`; c.lineWidth = f * .16; c.strokeStyle = 'rgba(5,6,10,.95)'; c.strokeText(s, 540, y); c.fillStyle = col; c.fillText(s, 540, y); } c.restore();
  text(c, 'नोएडा, 2008 · सच्चा केस', 540, 1632, '600 40px Poppins', '#FFFFFF', { glow: ['rgba(0,0,0,.95)', 16] });
} });
