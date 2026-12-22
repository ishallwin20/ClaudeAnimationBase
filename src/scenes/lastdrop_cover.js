// lastdrop_cover.js: the Instagram cover (cover.html): node render.mjs --page=cover.html --stills=0 --out=out/lastdrop_out
SHOTS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  burst(c, '#F0573F', '#F5684F', 0, 540, 1100);
  drop(c, 540, 1190, 2.1, 1, { mood: 'smug', arms: 'placard', noLegs: 1, look: [.5, 0] });
  label(c, 'झटका मारा...', 540, 400, 130, '#fff'); label(c, 'फिर भी गीली?', 540, 570, 168, YEL);
} });
