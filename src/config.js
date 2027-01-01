// config.js: project settings.
//   duration: the video's length in seconds.
//   bpm:      the rhythm that bounces, dances and pulse() follow. Clawd always moves to some beat; if the video has music,
//             set this to the song's tempo, and set offset to the time in seconds of its first downbeat.
//   w, h:     canvas size in pixels (default 1920×1080). This project is a 9:16 Instagram reel.
const PROJECT = { duration: 20, bpm: 100, offset: 0, w: 1080, h: 1920, audio: 'assets/vahana27_mix.wav', letterFont: 'Bangers',
  fonts: ['600 26px Poppins', '700 50px Poppins'] };
