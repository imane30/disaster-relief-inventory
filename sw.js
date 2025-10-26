// Service Worker for Disaster Relief Inventory PWA
const CACHE_NAME = 'disaster-relief-inventory-v1';
const OFFLINE_URL = '/inventory/index.html';

// Files to cache for offline use
const ASSETS_TO_CACHE = [
  '/inventory/index.html',
  '/inventory/css/colors.css',
  '/inventory/css/main.css',
  '/inventory/css/animations.css',
  '/inventory/css/sidebar.css',
  '/inventory/css/toolbar.css',
  '/inventory/css/cards.css',
  '/inventory/css/modals.css',
  '/inventory/css/accessibility.css',
  '/inventory/js/data.js',
  '/inventory/js/ui.js',
  '/inventory/js/filters.js',
  '/inventory/js/camera.js',
  '/inventory/js/import.js',
  '/inventory/js/export.js',
  '/inventory/js/app.js',
  'https://fonts.googleapis.com/icon?family=Material+Icons'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Caching app assets');
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.error('[SW] Failed to cache assets:', err);
        // Continue even if some assets fail to cache
      });
    })
  );
  self.skipWaiting(); // Force immediate activation
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim(); // Take control immediately
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Return cached version if available
      if (cachedResponse) {
        console.log('[SW] Serving from cache:', event.request.url);
        // Update cache in background (stale-while-revalidate)
        fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, response.clone());
            });
          }
        });
        return cachedResponse;
      }

      // Fetch from network
      console.log('[SW] Fetching from network:', event.request.url);
      return fetch(event.request)
        .then((response) => {
          // Don't cache if not a valid response
          if (!response || response.status !== 200 || response.type === 'error') {
            return response;
          }

          // Clone the response
          const responseToCache = response.clone();

          // Cache the fetched response
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return response;
        })
        .catch((error) => {
          console.error('[SW] Fetch failed:', error);
          // Return offline page for navigation requests
          if (event.request.mode === 'navigate') {
            return caches.match(OFFLINE_URL);
          }
          throw error;
        });
    })
  );
});

// Listen for messages from the client
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            return caches.delete(cacheName);
          })
        );
      })
    );
  }
});

// Background sync for offline data submission (future enhancement)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-inventory') {
    event.waitUntil(syncInventoryData());
  }
});

async function syncInventoryData() {
  // Placeholder for future offline sync functionality
  console.log('[SW] Background sync triggered');
}

