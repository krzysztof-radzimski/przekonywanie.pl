import assert from "node:assert/strict";
import test from "node:test";
import { jsonResponse, PLAYLIST_TTL_SECONDS, withCache } from "../functions/_shared/http.ts";
import { onPlaylistRefresh } from "../lib/client.ts";

test("Po wdrożeniu lista pomija godzinną kopię i pobiera zmiany po minucie", async t => {
  const url = "https://example.org/api/playlist/music";
  const entries = new Map([[url, jsonResponse({ videos: ["stary"] }, 3600)]]);
  const cache = {
    async match(key) { return entries.get(key.url)?.clone(); },
    async put(key, response) { entries.set(key.url, response); },
  };
  const previous = globalThis.caches;
  globalThis.caches = { default: cache };
  t.after(() => {
    if (previous === undefined) delete globalThis.caches;
    else globalThis.caches = previous;
  });

  const writes = [];
  const context = { request: new Request(url), waitUntil: promise => writes.push(promise) };
  const read = async videos => {
    const response = await withCache(context, async () => ({ videos }), PLAYLIST_TTL_SECONDS,
      data => data.videos.length > 0);
    await Promise.all(writes.splice(0));
    return { videos: (await response.json()).videos, policy: response.headers.get("cache-control") };
  };

  const first = await read(["nowy"]);
  assert.deepEqual(first, { videos: ["nowy"], policy: "public, max-age=60, s-maxage=60" });
  assert.deepEqual(await read(["kolejny"]), first);

  // Symulujemy wygaśnięcie tylko krótkiej kopii. Błąd nie może przedłużyć jej ważności.
  for (const [key, response] of entries) {
    if (response.headers.get("cache-control") === first.policy) entries.delete(key);
  }
  assert.deepEqual(await read([]), { videos: ["nowy"], policy: "no-store" });
  assert.deepEqual((await read(["kolejny", "nowy"])).videos, ["kolejny", "nowy"]);
});

test("Otwarta karta odświeża listę, ukryta czeka do powrotu użytkownika", t => {
  t.mock.timers.enable({ apis: ["setInterval"] });
  globalThis.window = globalThis;
  globalThis.document = new EventTarget();
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });
  let calls = 0;
  const unsubscribe = onPlaylistRefresh(() => { calls++; });
  t.mock.timers.tick(60_000);
  assert.equal(calls, 1);
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  t.mock.timers.tick(60_000);
  assert.equal(calls, 1);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(calls, 2);
  unsubscribe();
  t.mock.timers.tick(60_000);
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(calls, 2);
});
