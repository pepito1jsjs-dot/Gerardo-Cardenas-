const CACHE_NAME = 'chatbot-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2'
];

// Instalar el Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ Cache inicializado');
        return cache.addAll(urlsToCache.filter(url => !url.includes('http')));
      })
      .catch(err => {
        console.log('⚠️ Error al cachear archivos:', err);
      })
  );
});

// Activar el Service Worker
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Eliminando cache anterior:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Estrategia: Cache first, luego network
self.addEventListener('fetch', event => {
  // No cachear requests POST
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Si existe en cache, retornar
        if (response) {
          return response;
        }

        // Si no, intentar fetch
        return fetch(event.request).then(response => {
          // No cachear respuestas que no sean OK
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Cachear la respuesta
          const responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });

          return response;
        }).catch(() => {
          // Si fallan ambos, retornar página offline
          return caches.match('/index.html');
        });
      })
  );
});

// Permitir notificaciones push
self.addEventListener('push', event => {
  const data = event.data.json();
  const options = {
    body: data.body,
    icon: '/data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect fill="%235661f2" width="192" height="192" rx="45"/><text x="96" y="110" font-size="100" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="middle">AI</text></svg>'
  };
  
  event.waitUntil(
    self.registration.showNotification('ChatBot IA', options)
  );
});
