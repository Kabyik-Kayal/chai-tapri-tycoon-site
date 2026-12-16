const still = matchMedia('(prefers-reduced-motion: reduce)');
const tall = matchMedia('(max-aspect-ratio: 3/4)');
const $ = (id) => document.getElementById(id);

// Background clips: fetched when they come near, playing only while on screen.
const clips = [...document.querySelectorAll('video[data-name]')];
const source = (v) => (tall.matches && 'tall' in v.dataset ? `${v.dataset.name}-tall` : v.dataset.name);
function load(v) {
  const name = source(v);
  if (v.dataset.loaded === name) return;
  v.dataset.loaded = name;
  v.poster = `media/poster/${name}.webp`;
  if (!still.matches) v.src = `media/video/${name}.mp4`;
}
const near = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && load(e.target)),
  { rootMargin: '100% 0px' },
);
const seen = new IntersectionObserver(
  (entries) =>
    entries.forEach(({ target: v, isIntersecting }) => {
      if (still.matches) return;
      // A browser may refuse to play (low power mode): the poster stays.
      if (isIntersecting) { load(v); if (v.dataset.name === 'bulldozer') v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
    }),
  { threshold: 0.05 },
);
for (const v of clips) { near.observe(v); seen.observe(v); }
tall.addEventListener('change', () =>
  clips.forEach((v) => {
    if (!v.dataset.loaded) return;
    const playing = !v.paused;
    load(v);
    if (playing) v.play().catch(() => {});
  }),
);

// The dive into the cup. `CUP` is the middle of the chai in each picture, as a share of it.
const hero = $('hero'), art = $('art'), pour = $('pour'), text = $('hero-text'), bar = $('bar');
const CUP = { wide: [0.219, 0.852], tall: [0.495, 0.872] };
const upright = matchMedia('(max-aspect-ratio: 1/1)');
const clamp = (x) => Math.min(1, Math.max(0, x));
let box = null;
function measure() {
  art.style.transform = '';
  const r = art.getBoundingClientRect();
  const [x, y] = upright.matches ? CUP.tall : CUP.wide;
  art.style.transformOrigin = `${x * 100}% ${y * 100}%`;
  const top = hero.getBoundingClientRect().top;
  const pinned = Math.max(0, Math.min(-top, hero.offsetHeight - innerHeight));
  const cx = r.left + x * r.width, cy = r.top - top - pinned + y * r.height;
  box = {
    // How far the art may move at scale 1 before an edge of it would show.
    cx, cy, left: x * r.width, right: (1 - x) * r.width, below: (1 - y) * r.height,
    base: upright.matches ? 'translateX(-50%)' : 'translate(-50%, -50%)',
    dx: innerWidth / 2 - cx,
    dy: innerHeight / 2 - cy,
  };
}
function dive() {
  const past = hero.getBoundingClientRect().bottom;
  bar.classList.toggle('away', past > innerHeight * 0.6);
  if (still.matches || past < 0) return;
  const p = clamp(-hero.getBoundingClientRect().top / (hero.offsetHeight - innerHeight));
  const move = clamp(p / 0.7);
  const ease = move * move * (3 - 2 * move);
  const scale = Math.exp(Math.log(11) * ease * ease);
  // Follow the cup to the middle of the screen, but never so far that an edge of the art shows.
  const x = Math.max(innerWidth - box.cx - scale * box.right, Math.min(scale * box.left - box.cx, box.dx * ease));
  const y = Math.max(innerHeight - box.cy - scale * box.below, box.dy * ease);
  art.style.transform = `translate(${x}px, ${y}px) ${box.base} scale(${scale})`;
  pour.style.opacity = clamp((p - 0.48) / 0.24);
  const gone = clamp(p / 0.22);
  text.style.opacity = 1 - gone;
  text.style.visibility = gone === 1 ? 'hidden' : '';
}

// The route map follows the stall on screen.
const route = $('route'), journey = $('journey');
const stops = [...document.querySelectorAll('.stop')];
function follow() {
  const j = journey.getBoundingClientRect();
  route.classList.toggle('on', j.top < innerHeight * 0.4 && j.bottom > innerHeight * 0.75);
  let here = stops[0];
  for (const s of stops) if (s.getBoundingClientRect().top < innerHeight * 0.5) here = s;
  for (const a of route.children) {
    const on = a.dataset.stop === here.id;
    a.classList.toggle('here', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }
}

// Music: off until asked for, since browsers block it before a click. Each part of the page names
// its tune in data-music, and scrolling fades from one to the next. Fades use a gain node because
// iPhones ignore an audio element's own volume.
const LEVEL = 0.9, FADE = 1.4;
const buttons = [...document.querySelectorAll('.music')];
const parts = [...document.querySelectorAll('[data-music]')];
const tunes = new Map();
let sound = null, wanted = false, held = false, now = null;
function tuneFor(name) {
  if (!tunes.has(name)) {
    const audio = new Audio(`media/music/${name}.mp3`);
    audio.loop = true;
    const gain = sound.createGain();
    gain.gain.value = 0;
    sound.createMediaElementSource(audio).connect(gain).connect(sound.destination);
    tunes.set(name, { audio, gain: gain.gain, stop: 0 });
  }
  return tunes.get(name);
}
function fade(name, level) {
  const t = tuneFor(name), at = sound.currentTime;
  clearTimeout(t.stop);
  t.gain.cancelScheduledValues(at);
  t.gain.setValueAtTime(t.gain.value, at);
  t.gain.linearRampToValueAtTime(level, at + FADE);
  if (level) t.audio.play().catch(() => {});
  else t.stop = setTimeout(() => t.audio.pause(), FADE * 1000 + 50);
}
function tune() {
  if (!sound) return;
  let name = null;
  if (wanted && !held && !document.hidden)
    for (const p of parts) if (p.getBoundingClientRect().top < innerHeight * 0.5) name = p.dataset.music;
  if (name === now) return;
  if (now) fade(now, 0);
  if (name) { sound.resume(); fade(name, LEVEL); }
  now = name;
}
for (const b of buttons) {
  b.hidden = false;
  b.addEventListener('click', () => {
    wanted = !wanted;
    sound ??= new AudioContext();
    for (const each of buttons) each.setAttribute('aria-pressed', wanted);
    tune();
  });
}
document.addEventListener('visibilitychange', tune);

let queued = false;
const draw = () => { queued = false; dive(); follow(); tune(); };
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', () => { measure(); queue(); });
still.addEventListener('change', () => location.reload());
measure();
draw();

// The trailer has sound, so it starts only when asked.
const trailer = $('trailer'), film = trailer.querySelector('video');
film.controls = false;
$('play-trailer').addEventListener('click', () => {
  trailer.classList.add('playing');
  film.controls = true;
  film.focus();
  film.play().catch(() => {});
});
// The trailer brings its own music.
film.addEventListener('play', () => { held = true; tune(); });
for (const e of ['pause', 'ended']) film.addEventListener(e, () => { held = false; tune(); });
