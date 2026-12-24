// horseprayer_check.mjs: proves the board of reel/horse-prayer: every leap is a knight's, all 32 squares once, and the syllables in the horse's order spell verse 930.
//   node tools/horseprayer_check.mjs
const rows = ['स्थि रा ग सां स दा रा ध्या', 'वि ह ता क त ता म ता', 'स त्पा दु के स रा सा मा', 'रं ग रा ज प द न्न य'].map(r => r.split(' '));
const step = [[1, 30, 9, 20, 3, 24, 11, 26], [16, 19, 2, 29, 10, 27, 4, 23], [31, 8, 17, 14, 21, 6, 25, 12], [18, 15, 32, 7, 28, 13, 22, 5]];
const v929 = 'स्थिरागसांसदाराध्याविहताकततामतासत्पादुकेसरासामारंगराजपदन्नय', v930 = 'स्थितासमयराजत्पागतरामादकेगविदुरंहसांसन्नतादासाध्यातापकरासरा';
const sq = []; step.forEach((r, i) => r.forEach((n, j) => { if (sq[n - 1]) throw new Error('square twice: ' + n); sq[n - 1] = [i, j]; }));
const ok = (name, v) => { console.log((v ? 'ok   ' : 'FAIL ') + name); if (!v) process.exitCode = 1; };
ok('32 squares, each once', sq.length === 32 && sq.every(Boolean));
ok('31 leaps, all a knight\'s', sq.slice(1).every((q, i) => [Math.abs(q[0] - sq[i][0]), Math.abs(q[1] - sq[i][1])].sort().join() === '1,2'));
ok('read across = verse 929', rows.flat().join('') === v929); ok('the horse\'s order = verse 930', sq.map(([r, c]) => rows[r][c]).join('') === v930);
const [r, c] = sq[31]; ok(`it stops on ${rows[r][c]}, inside रं ग रा ज`, r === 3 && c === 2 && rows[3].slice(0, 4).join('') === 'रंगराज');
