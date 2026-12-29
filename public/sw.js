/**
 * Service worker — affiche une page « hors ligne » quand le réseau manque.
 *
 * Il ne garde aucune copie des pages : une ancienne version du site pouvait
 * réapparaître après un déploiement. À l'activation, il efface les copies
 * laissées par les versions précédentes.
 */

const PAGE_HORS_LIGNE = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Yowfencer</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;color:#061939;text-align:center}
main{padding:24px;max-width:420px}h1{font-size:22px}p{color:#475569;line-height:1.5}
button{margin-top:12px;padding:12px 28px;border:0;border-radius:999px;background:#061939;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}</style>
</head><body><main><h1>Connexion impossible</h1>
<p>Yowfencer ne répond pas. Vérifiez votre connexion internet, puis réessayez.</p>
<p lang="en">Yowfencer cannot be reached. Check your internet connection, then try again.</p>
<button onclick="location.reload()">Réessayer / Try again</button></main></body></html>`;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((noms) => Promise.all(noms.map((nom) => caches.delete(nom))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(PAGE_HORS_LIGNE, {
          status: 503,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        })
    )
  );
});
