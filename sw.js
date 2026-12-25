const CACHE_NAME = "akshats-ai-v2";
const APP_FILES = [
    "./",
    "./index.html",
    "./app.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];
const SHELL_URLS = new Set(APP_FILES.map(path => new URL(path, self.registration.scope).href));

self.addEventListener("install", event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        // Avoid installing a stale shell while updating an existing app.
        await cache.addAll(APP_FILES.map(path => new Request(path, {cache:"reload"})));
        await self.skipWaiting();
    })());
});

self.addEventListener("activate", event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key.startsWith("akshats-ai-") && key !== CACHE_NAME)
            .map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener("fetch", event => {
    const request = event.request;
    if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;

    // Only cache our public application shell, not arbitrary requests or user data.
    const isShell = SHELL_URLS.has(request.url);
    if (!isShell && request.mode !== "navigate") return;

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
            const response = await fetch(request);
            if (response.ok && isShell) await cache.put(request, response.clone()).catch(() => {});
            return response;
        } catch {
            return (isShell && await cache.match(request))
                || (request.mode === "navigate" && await cache.match("./index.html"))
                || Response.error();
        }
    })());
});
