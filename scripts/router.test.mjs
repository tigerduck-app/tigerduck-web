import assert from 'node:assert/strict';
import { test } from 'node:test';

/*
 * The router's scroll memory (src/lib/router.ts) in a stand-in browser. A tab holds the session
 * history and the session storage; each `load()` is one document of that tab, a fresh copy of the
 * router. React's commit is `commit()`: the layout effect useRoute runs with the committed path.
 * Restoration is manual, so a traversal leaves the scroll where it was, as browsers do.
 */

const STORAGE_KEY = 'td-scroll-offsets';
let documents = 0;

function split(url) {
  const at = url.indexOf('#');
  return at < 0 ? { path: url, hash: '' } : { path: url.slice(0, at), hash: url.slice(at) };
}

function tab(url = '/', { storageBlocked = false, elements = {} } = {}) {
  const store = new Map();
  return {
    entries: [{ ...split(url), state: null }],
    index: 0,
    elements,
    storageBlocked,
    store: { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, String(value)) },
    get entry() {
      return this.entries[this.index];
    },
    /** What the tab's storage holds, as a Map of entry key to offset. */
    saved() {
      return new Map(JSON.parse(store.get(STORAGE_KEY) ?? '[]'));
    },
    keyOf(index) {
      return this.entries[index].state?.tdEntry;
    },
  };
}

async function load(t) {
  const win = new EventTarget();
  const doc = new EventTarget();
  doc.visibilityState = 'visible';
  doc.getElementById = (id) => (id in t.elements ? { scrollIntoView: () => (win.scrollY = t.elements[id]) } : null);
  win.scrollY = 0;
  win.scrollCalls = 0;
  win.scrollTo = (to, y) => {
    win.scrollCalls++;
    win.scrollY = typeof to === 'object' ? to.top : y;
  };
  win.history = {
    scrollRestoration: 'auto',
    get state() {
      return t.entry.state;
    },
    pushState(state, _unused, url) {
      t.entries.splice(t.index + 1);
      t.entries.push({ ...(url ? split(url) : t.entry), state: structuredClone(state) });
      t.index++;
    },
    replaceState(state, _unused, url) {
      t.entries[t.index] = { ...(url ? split(url) : t.entry), state: structuredClone(state) };
    },
  };
  win.location = {
    search: '',
    get pathname() {
      return t.entry.path;
    },
    get hash() {
      return t.entry.hash;
    },
  };
  Object.defineProperty(win, 'sessionStorage', {
    get() {
      if (t.storageBlocked) throw new Error('SecurityError: storage is blocked');
      return t.store;
    },
  });
  const use = () => {
    globalThis.window = win;
    globalThis.document = doc;
  };
  use();
  const router = await import(`../src/lib/router.ts?document=${++documents}`);
  const d = {
    win,
    router,
    get y() {
      return win.scrollY;
    },
    use,
    commit() {
      use();
      router.applyRouteScroll(router.getPath());
    },
    scroll(y) {
      use();
      win.scrollY = y;
      win.dispatchEvent(new Event('scroll'));
    },
    navigate(to, opts) {
      use();
      router.navigate(to, opts);
    },
    /** Back or forward: the entry changes, the scroll does not, and popstate fires. */
    go(delta) {
      use();
      const hash = t.entry.hash;
      t.index += delta;
      win.dispatchEvent(new Event('popstate'));
      if (t.entry.hash !== hash) win.dispatchEvent(new Event('hashchange'));
    },
    /** A plain <a href="#id"> the browser follows itself: a keyless entry, already scrolled. */
    followHash(hash) {
      use();
      t.entries.splice(t.index + 1);
      t.entries.push({ path: t.entry.path, hash, state: null });
      t.index++;
      win.scrollY = t.elements[hash.slice(1)] ?? 0;
      win.dispatchEvent(new Event('popstate'));
      win.dispatchEvent(new Event('hashchange'));
      win.dispatchEvent(new Event('scroll'));
    },
    hide() {
      use();
      doc.visibilityState = 'hidden';
      doc.dispatchEvent(new Event('visibilitychange'));
    },
    leave() {
      use();
      win.dispatchEvent(new Event('pagehide'));
    },
  };
  return d;
}

test('back and forward land each page where it was left, and a new page starts at the top', async () => {
  const d = await load(tab('/'));
  d.commit();
  assert.equal(d.win.history.scrollRestoration, 'manual');
  d.scroll(2400);
  d.navigate('/tigersync');
  d.commit();
  assert.equal(d.y, 0);
  d.scroll(300);
  d.go(-1);
  assert.equal(d.y, 300, 'the TigerSync page stays put until Home commits');
  d.commit();
  assert.equal(d.y, 2400);
  d.go(1);
  d.commit();
  assert.equal(d.y, 300);
  d.commit();
  assert.equal(d.y, 300, 'a second run of the same commit (StrictMode) changes nothing');
});

test('two Backs before a commit restore the entry reached, on its own page (review finding 1)', async () => {
  const d = await load(tab('/', { elements: { top: 0 } }));
  d.commit();
  d.scroll(3000);
  d.followHash('#top');
  assert.equal(d.y, 0);
  d.navigate('/download');
  d.commit();
  d.scroll(150);
  d.go(-1);
  d.go(-1);
  assert.equal(d.y, 150, 'the Download page on screen keeps its own offset');
  d.commit();
  assert.equal(d.y, 3000);
});

test('a scroll between a popstate and its commit is noted under the page on screen (finding 2)', async () => {
  const d = await load(tab('/'));
  d.commit();
  d.scroll(2700);
  d.navigate('/privacy-policy');
  d.commit();
  d.scroll(400);
  d.go(-1);
  d.scroll(400);
  d.commit();
  assert.equal(d.y, 2700);
  d.go(1);
  d.commit();
  assert.equal(d.y, 400);
});

test('a document back from the back-forward cache merges into storage, not over it (finding 3)', async () => {
  const t = tab('/privacy-policy');
  const privacy = await load(t);
  privacy.commit();
  privacy.scroll(500);
  // A plain link to Home: another document, while this one waits in the back-forward cache.
  privacy.leave();
  t.entries.push({ path: '/', hash: '', state: null });
  t.index++;
  const home = await load(t);
  home.commit();
  home.scroll(2600);
  home.leave();
  const homeKey = t.keyOf(1);
  // Back to the cached Privacy, then Forward: Privacy is left again and saves.
  t.index--;
  privacy.leave();
  t.index++;
  assert.equal(t.saved().get(homeKey), 2600);
  assert.equal(t.saved().get(t.keyOf(0)), 500);
  // Home's document was evicted: a new one reads what the tab saved.
  const again = await load(t);
  again.commit();
  assert.equal(again.y, 2600);
});

test('with session storage blocked, reloads stay the browser\'s and back and forward still work (finding 4)', async () => {
  const d = await load(tab('/privacy-policy', { storageBlocked: true }));
  d.commit();
  assert.equal(d.win.history.scrollRestoration, 'auto', 'nothing here outlives the document, so the browser restores a reload');
  d.scroll(1800);
  d.navigate('/');
  d.commit();
  d.scroll(2500);
  d.go(-1);
  d.commit();
  assert.equal(d.y, 1800);
  d.go(1);
  d.commit();
  assert.equal(d.y, 2500);
  d.leave();
});

test('hiding the tab saves the offsets, for a tab discarded without a pagehide (finding 4)', async () => {
  const t = tab('/');
  const first = await load(t);
  first.commit();
  first.scroll(900);
  first.navigate('/tigersync');
  first.commit();
  first.scroll(120);
  first.hide();
  assert.equal(t.saved().get(t.keyOf(0)), 900);
  assert.equal(t.saved().get(t.keyOf(1)), 120);
  const reopened = await load(t);
  reopened.commit();
  assert.equal(reopened.y, 120);
  reopened.go(-1);
  reopened.commit();
  assert.equal(reopened.y, 900);
});

test('a cold load with a #hash reaches its target once mounted; one without is left alone (finding 5)', async () => {
  const linked = await load(tab('/privacy-policy#footnote-2', { elements: { 'footnote-2': 3100 } }));
  linked.commit();
  assert.equal(linked.y, 3100);
  const plain = await load(tab('/privacy-policy'));
  plain.commit();
  assert.equal(plain.win.scrollCalls, 0);
});

test('offsets are kept for the 50 most recent entries only, in memory and in storage (finding 8)', async () => {
  const t = tab('/');
  const d = await load(t);
  d.commit();
  for (let i = 0; i < 60; i++) {
    d.scroll(1000 + i);
    d.navigate(i % 2 ? '/' : '/tigersync');
    d.commit();
  }
  d.scroll(5);
  // Back to an entry 10 steps away: still remembered.
  d.go(-10);
  d.commit();
  assert.equal(d.y, 1050);
  // Back to the first entry, 60 steps away: long dropped, so it starts at the top.
  d.go(-50);
  d.commit();
  assert.equal(d.y, 0);
  d.leave();
  assert.ok(t.saved().size <= 50);
});

test('a #hash link on the page, Back and Forward across it (no render in between)', async () => {
  const d = await load(tab('/', { elements: { top: 0 } }));
  d.commit();
  d.scroll(3000);
  d.followHash('#top');
  assert.equal(d.y, 0);
  d.go(-1);
  assert.equal(d.y, 3000);
  d.go(1);
  assert.equal(d.y, 0);
});

test("the phone's full-screen entry shares its page: Back from it leaves the page as it is", async () => {
  const d = await load(tab('/'));
  d.commit();
  d.scroll(120);
  d.use();
  d.win.history.pushState({ ...d.win.history.state, tdPhone: true }, '');
  d.go(-1);
  assert.equal(d.y, 120);
});

test('unreadable saved offsets are written over, not left to block every save', async () => {
  const t = tab('/');
  t.store.setItem(STORAGE_KEY, '{not json');
  const d = await load(t);
  d.commit();
  d.scroll(700);
  d.hide();
  assert.equal(t.saved().get(t.keyOf(0)), 700);
});

test('a page that renames its entry in place keeps its offset, there and on the way back', async () => {
  const t = tab('/privacy-policy');
  const d = await load(t);
  d.commit();
  d.scroll(900);
  d.navigate('/privacy-policy/android', { inPlace: true });
  d.commit();
  assert.equal(d.y, 900);
  assert.equal(t.entries.length, 1);
  assert.equal(t.entry.path, '/privacy-policy/android');
  d.navigate('/tigersync');
  d.commit();
  assert.equal(d.y, 0);
  d.go(-1);
  d.commit();
  assert.equal(d.y, 900);
});

test('a second click before the new page is shown keeps where the old one was left', async () => {
  const d = await load(tab('/privacy-policy'));
  d.commit();
  d.scroll(900);
  d.navigate('/delete-account');
  d.navigate('/delete-account');
  d.commit();
  assert.equal(d.y, 0);
  d.go(-1);
  d.commit();
  assert.equal(d.y, 900);
});

test('a view of the page that is about to go is not opened in the place of the next page', async () => {
  const d = await load(tab('/privacy-policy'));
  d.commit();
  d.scroll(900);
  d.navigate('/delete-account');
  d.navigate('/privacy-policy/android', { inPlace: true });
  d.commit();
  assert.equal(d.win.location.pathname, '/delete-account');
  d.go(-1);
  d.commit();
  assert.equal(d.y, 900);
});

test('a link to the page on screen goes back to its top, or to its #hash target', async () => {
  const d = await load(tab('/', { elements: { contributors: 3200 } }));
  d.commit();
  d.scroll(900);
  d.navigate('/');
  assert.equal(d.y, 0);
  d.navigate('/#contributors');
  d.scroll(100);
  d.navigate('/#contributors');
  assert.equal(d.y, 3200);
  d.scroll(500);
  d.navigate('/#contributors', { inPlace: true });
  assert.equal(d.y, 500, 'a view already on screen stays where the reader is');
});
