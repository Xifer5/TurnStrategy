// Sonido sintetizado con WebAudio: una melodía por pantalla y efectos cortos.
const SOUND_KEY = 'cantoalba-sound';
const LEVELS_KEY = 'cantoalba-volume';
const soundLevels = (() => { try { return { music: 100, effects: 100, ...JSON.parse(localStorage.getItem(LEVELS_KEY)) }; } catch { return { music: 100, effects: 100 }; } })();
const audio = { context: null, master: null, buses: {}, timer: null, track: null, step: 0,
  muted: (() => { try { return localStorage.getItem(SOUND_KEY) === 'off'; } catch { return false; } })() };
// Notas como semitonos sobre La 220; null es silencio. Cada pista: tempo, melodía y bajo.
const TRACKS = {
  map: { beat: 0.42, melody: [0, 3, 7, 10, 7, 3, 5, null, -2, 2, 5, 9, 5, 2, 3, null], bass: [-12, -12, -14, -14] },
  castle: { beat: 0.48, melody: [3, 7, 10, 12, 10, 7, 8, null, 5, 8, 12, 15, 12, 10, 7, null], bass: [-9, -7, -4, -9] },
  battle: { beat: 0.24, melody: [0, 0, 7, 0, 8, 7, 3, 5, 0, 0, 10, 0, 8, 7, 5, 2], bass: [-12, -12, -16, -14] }
};
function tone(frequency, start, length, { type = 'triangle', volume = 0.2, slide = 0, bus = 'effects' } = {}) {
  const { context, master } = audio;
  const oscillator = context.createOscillator(), gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(audio.buses[bus] || master);
  oscillator.start(start);
  oscillator.stop(start + length + 0.05);
}
const pitch = semitones => 220 * 2 ** (semitones / 12);
function playBeat() {
  if (audio.muted || document.hidden) return;
  const name = state.screen in TRACKS ? state.screen : 'map', track = TRACKS[name];
  if (name !== audio.track) { audio.track = name; audio.step = 0; restartMusic(); return; }
  const now = audio.context.currentTime + 0.05, note = track.melody[audio.step % track.melody.length];
  if (note !== null) tone(pitch(note), now, track.beat * 1.6, { volume: 0.05, bus: 'music' });
  if (audio.step % 4 === 0) tone(pitch(track.bass[audio.step / 4 % track.bass.length]), now, track.beat * 3.6, { type: 'sine', volume: 0.09, bus: 'music' });
  if (name === 'battle' && audio.step % 2 === 0) tone(70, now, 0.12, { type: 'sine', volume: 0.16, slide: -35, bus: 'music' });
  audio.step++;
}
function restartMusic() {
  clearInterval(audio.timer);
  if (audio.muted || !audio.context) return;
  audio.track = state.screen in TRACKS ? state.screen : 'map';
  audio.timer = setInterval(playBeat, TRACKS[audio.track].beat * 1000);
}
const EFFECTS = {
  hit: [[160, 0, 0.12, { type: 'square', volume: 0.12, slide: -100 }]],
  shoot: [[900, 0, 0.14, { type: 'sawtooth', volume: 0.07, slide: -650 }]],
  wall: [[90, 0, 0.35, { type: 'square', volume: 0.2, slide: -55 }]],
  coin: [[988, 0, 0.09, { volume: 0.14 }], [1319, 0.08, 0.18, { volume: 0.14 }]],
  build: [[220, 0, 0.1, { type: 'square', volume: 0.1 }], [220, 0.14, 0.1, { type: 'square', volume: 0.1 }], [330, 0.28, 0.25, { volume: 0.16 }]],
  magic: [[440, 0, 0.4, { type: 'sine', volume: 0.14, slide: 700 }]],
  day: [[392, 0, 0.2, { volume: 0.12 }], [523, 0.16, 0.3, { volume: 0.12 }]],
  week: [[392, 0, 0.2, {}], [523, 0.16, 0.2, {}], [659, 0.32, 0.4, {}]],
  level: [[523, 0, 0.15, {}], [659, 0.12, 0.15, {}], [784, 0.24, 0.45, {}]]
};
function sfx(name) {
  if (audio.muted || !audio.context) return;
  const now = audio.context.currentTime + 0.01;
  for (const [frequency, delay, length, options] of EFFECTS[name] || []) tone(frequency, now + delay, length, options);
}
// Los navegadores solo permiten sonido después de una pulsación del jugador.
function startAudio() {
  if (audio.muted) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  if (!audio.context) {
    audio.context = new Context();
    audio.master = audio.context.createGain();
    audio.master.connect(audio.context.destination);
    for (const bus of ['music', 'effects']) {
      audio.buses[bus] = audio.context.createGain();
      audio.buses[bus].gain.value = soundLevels[bus] / 100;
      audio.buses[bus].connect(audio.master);
    }
    restartMusic();
  }
  if (audio.context.state === 'suspended') audio.context.resume();
}
function setSoundLevel(bus, value) {
  soundLevels[bus] = value;
  if (audio.buses[bus]) audio.buses[bus].gain.value = value / 100;
  try { localStorage.setItem(LEVELS_KEY, JSON.stringify(soundLevels)); } catch { /* preferencia opcional */ }
}
function renderSoundButton() {
  const button = document.querySelector('#sound-toggle');
  button.textContent = audio.muted ? '🔇' : '🔊';
  button.setAttribute('aria-pressed', String(!audio.muted));
  button.title = audio.muted ? 'Activar sonido' : 'Silenciar';
}
document.querySelector('#sound-toggle').addEventListener('click', () => {
  audio.muted = !audio.muted;
  try { localStorage.setItem(SOUND_KEY, audio.muted ? 'off' : 'on'); } catch { /* preferencia opcional */ }
  renderSoundButton();
  if (audio.muted) clearInterval(audio.timer);
  else { startAudio(); restartMusic(); }
});
document.addEventListener('pointerdown', startAudio);
document.addEventListener('keydown', startAudio);
renderSoundButton();
