/* Keeps the whole app on the device so it opens with no internet.
   IMPORTANT: change VERSION every time you change any file, or phones keep the old one. */
const VERSION = '56';
const PREFIX = 'rep-coach-files-';
const CACHE = PREFIX + VERSION;
const FILES = [
  './',
  'src/app.css',
  'src/app.js',
  'src/art.js',
  'src/cloud.js',
  'src/library.js',
  'src/moves.js',
  'src/plans.js',
  'manifest.webmanifest',
  'assets/fonts/barlow-400.woff2',
  'assets/fonts/barlow-500.woff2',
  'assets/fonts/barlow-600.woff2',
  'assets/fonts/barlow-condensed-700.woff2',
  'assets/icons/alekkho.svg',
  'assets/icons/icon-180.png',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png'
];

/* Voices are large, so they have their own store and are not downloaded again with every update.
   Change VOICE_VERSION only when a file in assets/voices/ changes. */
const VOICE_VERSION = '4';
const VOICE_PREFIX = 'rep-coach-voices-';
const VOICE_CACHE = VOICE_PREFIX + VOICE_VERSION;
const VOICES = ['bella', 'grace', 'leo', 'max'].map(v => `assets/voices/${v}.js`);
/* up to version 21 the voices were in voices/: phones that have them keep them, without a new download */
const OLD_PLACE = f => f.replace('assets/', '');
const addVoices = async () => {
  const c = await caches.open(VOICE_CACHE);
  await Promise.all(VOICES.map(async f => {
    if (await c.match(f)) return;
    const old = await c.match(OLD_PLACE(f));
    return old ? c.put(f, old) : c.add(new Request(f, { cache: 'reload' }));
  }));
};

/* All files must download, otherwise the old version stays in use. */
self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))),
    addVoices()
  ]));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => (k.startsWith(PREFIX) && k !== CACHE) || (k.startsWith(VOICE_PREFIX) && k !== VOICE_CACHE)).map(k => caches.delete(k))))
      .then(() => caches.open(VOICE_CACHE))
      .then(c => Promise.all(VOICES.map(f => c.delete(OLD_PLACE(f)))))
      .then(() => self.clients.claim())
  );
});

/* The page sends this when the person taps "Update app". */
self.addEventListener('message', e => {
  if (e.data === 'update') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/__/')) return; /* Google sign-in always needs the internet */
  const root = new URL('./', location).pathname;
  const isApp = e.request.mode === 'navigate' && (url.pathname === root || url.pathname === root + 'index.html');
  e.respondWith(
    caches.open(CACHE)
      .then(c => c.match(isApp ? './' : e.request, { ignoreSearch: true }))
      .then(hit => hit || caches.open(VOICE_CACHE).then(c => c.match(e.request, { ignoreSearch: true })))
      .then(hit => hit || fetch(e.request))
  );
});
