/* Keeps the whole app on the device so it opens with no internet.
   IMPORTANT: change VERSION every time you change any file, or phones keep the old one. */
const VERSION = '21';
const PREFIX = 'rep-coach-files-';
const CACHE = PREFIX + VERSION;
const FILES = [
  './',
  'app.css',
  'app.js',
  'art.js',
  'library.js',
  'moves.js',
  'manifest.webmanifest',
  'fonts/barlow-400.woff2',
  'fonts/barlow-500.woff2',
  'fonts/barlow-600.woff2',
  'fonts/barlow-condensed-700.woff2',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png'
];

/* Voices are large, so they have their own store and are not downloaded again with every update.
   Change VOICE_VERSION only when a file in voices/ changes. */
const VOICE_VERSION = '3';
const VOICE_PREFIX = 'rep-coach-voices-';
const VOICE_CACHE = VOICE_PREFIX + VOICE_VERSION;
const VOICES = ['voices/bella.js', 'voices/grace.js', 'voices/leo.js', 'voices/max.js'];
const addVoices = async () => {
  const c = await caches.open(VOICE_CACHE);
  await Promise.all(VOICES.map(async f => (await c.match(f)) || c.add(new Request(f, { cache: 'reload' }))));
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
  const root = new URL('./', location).pathname;
  const isApp = e.request.mode === 'navigate' && (url.pathname === root || url.pathname === root + 'index.html');
  e.respondWith(
    caches.open(CACHE)
      .then(c => c.match(isApp ? './' : e.request, { ignoreSearch: true }))
      .then(hit => hit || caches.open(VOICE_CACHE).then(c => c.match(e.request, { ignoreSearch: true })))
      .then(hit => hit || fetch(e.request))
  );
});
