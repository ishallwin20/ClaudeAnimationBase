// cern_tl.js: the timeline of the CERN Shiva reel (ad 167), from the voice (cern_vo.js). Shared by the overlay (cern.js), the sound
// (tools/cern_sfx.mjs) and Blender (blender/cern.py reads out/cern_bl/tl.json, written by tools/bl_tl.mjs).
const TL = (() => {
  const LN = VO.lines, norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { HOOK_E: LN.hook.end, REAL: LN.real.a, CERN: Wd('real', 'cern'), INDIA: Wd('real', 'india'), REAL_E: LN.real.end, WHY: LN.stay.a, DANCING: Wd('stay', 'dancing'), WATCH: Wd('stay', 'watch'), ANSWER: Wd('stay', 'answer'), UNDER: Wd('stay', 'underground'), STAY_E: LN.stay.end,
    TUN: LN.tun.a, KM: Wd('tun', '27'), MAG: Wd('tun', 'magnets'), COLD: Wd('tun', 'colder'), TUN_E: LN.tun.end, RACE: LN.race.a, LIGHT: Wd('race', 'speed'), LAPS: Wd('race', 'eleven'), SECOND: Wd('race', 'second'), RACE_E: LN.race.end, THEN: LN.meet.a, MEET: Wd('meet', 'meet'), MEET_E: LN.meet.end,
    BORN: LN.born.a, NEW: Wd('born', 'new'), PURE: Wd('born', 'pure'), GONE: Wd('born', 'gone'), BORN_E: LN.born.end, CRE: LN.seen.a, DES: Wd('seen', 'destruction'), AGAIN: Wd('seen', 'again'), LOOK: Wd('seen', 'look'), SHIVA: Wd('seen', 'shiva'), SEEN_E: LN.seen.end,
    DRUM: LN.drum.a, DRUMW: Wd('drum', 'drum'), CREW: Wd('drum', 'creation'), DRUM_E: LN.drum.end, FIRE: LN.fire.a, FIREW: Wd('fire', 'fire'), DESW: Wd('fire', 'destruction'), FIRE_E: LN.fire.end, PALM: LN.palm.a, AFRAID: Wd('palm', 'afraid'), PALM_E: LN.palm.end, FOOT: LN.foot.a, FREE: Wd('foot', 'freedom'), FOOT_E: LN.foot.end,
    CHOLA: LN.chola.a, BRONZE: Wd('chola', 'bronze'), THOUS: Wd('chola', 'thousand'), CHOLA_E: LN.chola.end, DID: LN.did.a, NO: Wd('did', 'no'), BUT: Wd('did', 'but'), STILL: Wd('did', 'stands'), DANCE: Wd('did', 'dance'), DID_E: LN.did.end,
    PLAQ: LN.plaq.a, QUOTE: Wd('plaq', 'for'), SDANCE: Wd('plaq', 'shivas'), SUB: Wd('plaq', 'subatomic'), PLAQ_E: LN.plaq.end, ASK: LN.ask.a, HAR: Wd('ask', 'har'), ASK_E: LN.ask.end, FOLLOW: LN.follow.a, FOLLOW_E: LN.follow.end };
  T.DIVE = T.ANSWER + .75;          // through the ring and down
  T.PIPE = T.RACE - .12;            // into the magnet
  T.MAP = T.LAPS - .30;             // up over the ring
  T.INTO = T.THEN - .10;            // down into the detector
  T.HIT = T.MEET_E + .12;           // the two bunches touch
  T.TURN = T.LOOK + .20;            // the sparks curl into his ring
  T.BACK = T.PLAQ - .55;            // through the ring, home
  T.CARD = T.ASK_E + 1.55; T.END = T.CARD + 5.2;
  return T;
})();
