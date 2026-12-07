// Project settings. Every scene reads these.
//   duration: total length of the video in seconds.
//   bpm:      the rhythm that bounces, dances and pulse() follow. Clawd always moves to some beat; if the video has music,
//             set this to the song's tempo, and set offset to the time in seconds of its first downbeat.
//   w, h:     canvas size in pixels (default 1920×1080). This project is a 9:16 Instagram reel.
const PROJECT = { duration: 120.0, bpm: 112, offset: 0, w: 1080, h: 1920, audio: 'assets/panchali_mix.wav', letterFont: 'Bangers',
  fonts: ['50px Marcellus', '700 50px Poppins', '700 52px Poppins', '500 38px Poppins', '700 34px Poppins', '700 26px Poppins', '500 24px Poppins', '500 28px Poppins', '700 60px Poppins', '700 22px Poppins', '700 18px Poppins'] };
