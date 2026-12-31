// Sonido del juego: música por situación y efectos cortos.
// Todo se sintetiza con WebAudio; si en AUDIO_FILES hay una grabación, suena esa en su lugar.
const SOUND_KEY = 'cantoalba-sound';
const LEVELS_KEY = 'cantoalba-volume';
// Pistas propias (outputs/prompts-audio.md). Por ejemplo: map: 'audio/map.mp3', 'sfx-coin': 'audio/coin.mp3'.
const AUDIO_FILES = {
  title: 'audio/title.mp3', map: 'audio/map.mp3', castle: 'audio/castle.mp3', battle: 'audio/battle.mp3', siege: 'audio/siege.mp3'
};
const soundLevels = (() => { try { return { music: 100, effects: 100, ...JSON.parse(localStorage.getItem(LEVELS_KEY)) }; } catch { return { music: 100, effects: 100 }; } })();
const audio = { context: null, buses: {}, room: null, noise: null, timer: null, track: null, step: 0, next: 0, player: null,
  muted: (() => { try { return localStorage.getItem(SOUND_KEY) === 'off'; } catch { return false; } })() };

// Notas en semitonos sobre La 220. Cada acorde dura ocho pasos; en la melodía, null es silencio.
const chord = (root, minor = false) => [root, root + (minor ? 3 : 4), root + 7];
const _ = null;
const TRACKS = {
  title: { beat: 0.36, lead: 'horn', arp: 'harp', drums: null,
    chords: [chord(0, true), chord(-4), chord(3), chord(-2), chord(0, true), chord(-4), chord(5, true), chord(7)],
    melody: [12, _, _, 7, 10, _, 12, _, 15, _, _, 12, 8, _, _, _, 10, _, 7, _, 10, _, 14, _, 12, _, _, 10, 9, _, _, _,
      12, _, _, 7, 10, _, 12, _, 15, _, 17, _, 20, _, 19, _, 17, _, 15, _, 12, _, 14, _, 11, _, _, _, _, _, _, _] },
  map: { beat: 0.34, lead: 'flute', arp: 'harp', drums: null,
    chords: [chord(0, true), chord(3), chord(-2), chord(5, true), chord(0, true), chord(-4), chord(-2), chord(0, true)],
    melody: [_, _, 12, _, 10, _, 7, _, 10, _, _, _, 15, _, 14, _, 10, _, _, _, 14, _, 17, _, 12, _, _, _, _, _, _, _,
      _, _, 7, _, 10, _, 12, _, 15, _, 12, _, 8, _, _, _, 10, _, 9, _, 5, _, 10, _, 7, _, _, _, 0, _, _, _] },
  castle: { beat: 0.4, lead: 'harp', arp: 'harp', drums: null,
    chords: [chord(3), chord(-2), chord(0, true), chord(-4), chord(3), chord(8), chord(-2), chord(3)],
    melody: [15, _, 19, _, 22, _, 19, _, 17, _, 14, _, 10, _, _, _, 12, _, 15, _, 19, _, 17, 15, 12, _, _, _, 8, _, _, _,
      15, _, 19, _, 22, _, 24, _, 20, _, 15, _, 12, _, _, _, 14, _, 10, _, 17, _, 14, _, 15, _, _, _, _, _, _, _] },
  battle: { beat: 0.17, lead: 'horn', arp: 'strings', drums: 'march',
    chords: [chord(0, true), chord(0, true), chord(-4), chord(-2), chord(0, true), chord(5, true), chord(-4), chord(-5)],
    melody: [12, _, 12, 7, 12, _, 15, _, 14, _, 12, _, 10, _, 7, _, 8, _, 12, _, 15, _, 12, _, 14, _, 10, _, 14, _, 17, _,
      12, _, 12, 15, 19, _, 17, _, 17, _, 14, _, 12, _, 8, _, 15, _, 12, _, 8, _, 12, _, 14, _, 11, _, 7, _, _, _] },
  siege: { beat: 0.19, lead: 'horn', arp: 'strings', drums: 'war',
    chords: [chord(-5, true), chord(-5, true), chord(-4), chord(-7), chord(-5, true), chord(0, true), chord(-4), chord(-6)],
    melody: [7, _, _, _, 7, 8, 7, _, 3, _, _, _, 2, _, 3, _, 8, _, _, _, 12, _, 8, _, 5, _, _, _, 2, _, _, _,
      7, _, _, _, 10, _, 12, _, 15, _, _, _, 14, _, 12, _, 8, _, _, _, 15, _, 12, _, 13, _, _, _, 6, _, _, _] }
};
const pitch = semitones => 220 * 2 ** (semitones / 12);

// --- Mesa de mezclas: dos canales, una sala con reverberación y un limitador. ---
function buildMixer(context) {
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -12; limiter.ratio.value = 8; limiter.attack.value = 0.004; limiter.release.value = 0.2;
  limiter.connect(context.destination);
  const master = context.createGain();
  master.gain.value = 1.8;
  master.connect(limiter);
  const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  // La sala: ruido que se apaga, distinto en cada oído.
  const tail = context.createBuffer(2, Math.floor(context.sampleRate * 2.4), context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = tail.getChannelData(channel);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  }
  const room = context.createConvolver(), wet = context.createGain();
  room.buffer = tail; wet.gain.value = 0.3;
  room.connect(wet).connect(master);
  const buses = {};
  for (const bus of ['music', 'effects']) {
    buses[bus] = context.createGain();
    buses[bus].gain.value = soundLevels[bus] / 100;
    buses[bus].connect(master);
    buses[bus].connect(room);
  }
  Object.assign(audio, { context, buses, noise });
}

// --- Instrumentos. ---
function voice(frequency, start, length, { type = 'triangle', volume = 0.2, attack = 0.02, slide = 0, cutoff = 0, detune = 0, vibrato = 0, bus = 'effects' } = {}) {
  const { context } = audio;
  const gain = context.createGain(), oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.detune.value = detune;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), start + length);
  if (vibrato) {
    const wobble = context.createOscillator(), depth = context.createGain();
    wobble.frequency.value = 5; depth.gain.value = frequency * vibrato;
    wobble.connect(depth).connect(oscillator.frequency);
    wobble.start(start + length * 0.3); wobble.stop(start + length);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  let source = oscillator;
  if (cutoff) {
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = cutoff;
    oscillator.connect(filter); source = filter;
  }
  source.connect(gain).connect(audio.buses[bus]);
  oscillator.start(start);
  oscillator.stop(start + length + 0.05);
}
function rush(start, length, { volume = 0.2, from = 2000, to = 0, type = 'bandpass', bus = 'effects' } = {}) {
  const { context } = audio;
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
  source.buffer = audio.noise;
  filter.type = type;
  filter.frequency.setValueAtTime(from, start);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(gain).connect(audio.buses[bus]);
  source.start(start);
  source.stop(start + length + 0.05);
}
const drum = (start, volume, bus = 'music') => {
  voice(120, start, 0.22, { type: 'sine', volume, slide: -75, attack: 0.005, bus });
  rush(start, 0.08, { volume: volume * 0.35, from: 500, type: 'lowpass', bus });
};
const INSTRUMENTS = {
  harp: (note, at, length, volume) => {
    voice(pitch(note), at, length, { volume, attack: 0.008, bus: 'music' });
    voice(pitch(note + 12), at, length * 0.5, { type: 'sine', volume: volume * 0.3, attack: 0.005, bus: 'music' });
  },
  flute: (note, at, length, volume) => voice(pitch(note), at, length, { type: 'sine', volume, attack: 0.09, vibrato: 0.006, bus: 'music' }),
  horn: (note, at, length, volume) => {
    for (const detune of [-6, 6]) voice(pitch(note), at, length, { type: 'sawtooth', volume: volume * 0.45, attack: 0.06, cutoff: 1400, detune, bus: 'music' });
  },
  strings: (note, at, length, volume) => voice(pitch(note), at, length, { type: 'sawtooth', volume: volume * 0.6, attack: 0.02, cutoff: 1100, bus: 'music' })
};
function playStep(track, step, at) {
  const bar = Math.floor(step / 8) % track.chords.length, beat = step % 8;
  const [root, third, fifth] = track.chords[bar];
  if (beat === 0) {
    // Colchón de cuerdas y bajo, un acorde por compás.
    for (const note of [root, third, fifth]) for (const detune of [-7, 7]) voice(pitch(note - 12), at, track.beat * 8.5, { type: 'sawtooth', volume: 0.012, attack: track.beat * 2, cutoff: 800, detune, bus: 'music' });
    voice(pitch(root - 24), at, track.beat * 7, { type: 'sine', volume: 0.11, attack: 0.04, bus: 'music' });
  }
  const run = [root, fifth, third + 12, fifth, root + 12, fifth, third + 12, fifth];
  INSTRUMENTS[track.arp](run[beat] - (track.arp === 'strings' ? 12 : 0), at, track.beat * (track.arp === 'strings' ? 0.9 : 2.4), 0.03);
  const note = track.melody[step % track.melody.length];
  if (note !== null) INSTRUMENTS[track.lead](note, at, track.beat * (track.drums ? 2.2 : 3.2), 0.06);
  if (track.drums === 'march') { if (beat % 4 === 0) drum(at, 0.17); if (beat % 2 === 1) rush(at, 0.05, { volume: 0.035, from: 4500, bus: 'music' }); }
  if (track.drums === 'war') { if (beat === 0 || beat === 3) drum(at, 0.24); if (beat === 6 || beat === 7) drum(at, 0.11); }
}

// --- Qué suena en cada momento. ---
function currentTrack() {
  if (document.querySelector('#opening-modal')?.hidden === false) return 'title';
  if (state.screen === 'battle') return state.battle?.gates ? 'siege' : 'battle';
  return state.screen === 'castle' ? 'castle' : 'map';
}
function stopFile() { audio.player?.pause(); audio.player = null; }
function scheduleMusic() {
  if (audio.muted || document.hidden) { audio.player?.pause(); return; }
  const name = currentTrack(), now = audio.context.currentTime;
  if (name !== audio.track) {
    stopFile();
    Object.assign(audio, { track: name, step: 0, next: now + 0.08 });
    if (AUDIO_FILES[name]) {
      audio.player = new Audio(AUDIO_FILES[name]);
      audio.player.loop = true;
      audio.player.volume = soundLevels.music / 100 * 0.6;
    }
  }
  if (audio.player) { if (audio.player.paused) audio.player.play()?.catch(() => {}); return; }
  const track = TRACKS[name];
  // Se programa con un poco de adelanto para que el ritmo no tiemble.
  if (audio.next < now) audio.next = now + 0.05;
  while (audio.next < now + 0.35) {
    playStep(track, audio.step++, audio.next);
    audio.next += track.beat;
  }
}
function restartMusic() {
  clearInterval(audio.timer);
  audio.track = null;
  if (audio.muted || !audio.context) return;
  scheduleMusic();
  audio.timer = setInterval(scheduleMusic, 100);
}

// --- Efectos. ---
const bell = (note, at, volume, length = 0.5) => {
  for (const [ratio, level] of [[1, 1], [2.76, 0.35], [5.4, 0.15]]) voice(pitch(note) * ratio, at, length / Math.sqrt(ratio), { type: 'sine', volume: volume * level, attack: 0.004 });
};
const brass = (note, at, length, volume = 0.1) => {
  for (const detune of [-8, 8]) voice(pitch(note), at, length, { type: 'sawtooth', volume: volume * 0.5, attack: 0.03, cutoff: 2200, detune });
};
const EFFECTS = {
  hit: t => { rush(t, 0.11, { volume: 0.3, from: 1800, to: 300 }); voice(150, t, 0.16, { type: 'sine', volume: 0.3, slide: -90, attack: 0.004 }); bell(19, t, 0.04, 0.2); },
  shoot: t => { rush(t, 0.24, { volume: 0.55, from: 900, to: 4200 }); rush(t + 0.2, 0.07, { volume: 0.4, from: 700, type: 'lowpass' }); },
  wall: t => { rush(t, 0.6, { volume: 0.42, from: 900, to: 90, type: 'lowpass' }); voice(75, t, 0.5, { type: 'sine', volume: 0.35, slide: -40, attack: 0.005 }); },
  coin: t => { bell(26, t, 0.1, 0.3); bell(31, t + 0.07, 0.11, 0.55); },
  build: t => { for (const at of [0, 0.18]) { rush(t + at, 0.07, { volume: 0.3, from: 1200 }); voice(200, t + at, 0.09, { type: 'square', volume: 0.08, slide: -80 }); } brass(3, t + 0.36, 0.5); brass(10, t + 0.36, 0.5, 0.07); },
  magic: t => { [0, 4, 7, 12, 16, 19].forEach((note, i) => bell(note + 12, t + i * 0.06, 0.06, 0.7)); rush(t, 0.7, { volume: 0.06, from: 1500, to: 6000 }); },
  day: t => { bell(7, t, 0.11, 1); bell(12, t + 0.22, 0.11, 1.2); },
  week: t => { [3, 7, 10].forEach((note, i) => brass(note, t + i * 0.17, 0.3)); brass(15, t + 0.51, 0.8); drum(t + 0.51, 0.2, 'effects'); },
  level: t => { [3, 7, 10, 15].forEach((note, i) => bell(note + 12, t + i * 0.11, 0.09, 0.8)); },
  victory: t => {
    [[3, 0], [3, 0.16], [3, 0.32], [10, 0.5]].forEach(([note, at]) => brass(note, t + at, at < 0.5 ? 0.16 : 1.3, 0.13));
    brass(15, t + 0.5, 1.3); brass(19, t + 0.5, 1.3, 0.07); drum(t, 0.25, 'effects'); drum(t + 0.5, 0.3, 'effects');
  },
  defeat: t => { [[7, 0], [5, 0.45], [3, 0.9], [-1, 1.35]].forEach(([note, at]) => brass(note - 12, t + at, at < 1.35 ? 0.5 : 1.6, 0.12)); drum(t + 1.35, 0.22, 'effects'); }
};
function sfx(name) {
  if (audio.muted || !audio.context) return;
  const file = AUDIO_FILES[`sfx-${name}`];
  if (file) {
    const sound = new Audio(file);
    sound.volume = soundLevels.effects / 100;
    sound.play()?.catch(() => {});
    return;
  }
  EFFECTS[name]?.(audio.context.currentTime + 0.01);
}
// Los navegadores solo permiten sonido después de una pulsación del jugador.
function startAudio() {
  if (audio.muted) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  if (!audio.context) { buildMixer(new Context()); restartMusic(); }
  if (audio.context.state === 'suspended') audio.context.resume();
}
function setSoundLevel(bus, value) {
  soundLevels[bus] = value;
  if (audio.buses[bus]) audio.buses[bus].gain.value = value / 100;
  if (bus === 'music' && audio.player) audio.player.volume = value / 100 * 0.6;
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
  if (audio.muted) { clearInterval(audio.timer); stopFile(); }
  else { startAudio(); restartMusic(); }
});
document.addEventListener('pointerdown', startAudio);
document.addEventListener('keydown', startAudio);
renderSoundButton();
