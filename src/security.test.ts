// the rules that keep the site what the readme says it is: no html sinks, nothing that runs text
// as code, no request or link to another host, no new tab that can reach back, nothing kept in
// the browser that is not on the list below. each was a sentence people kept by reading until
// this file. change a rule and its list together, on purpose.
//
// every rule is a function of (file, code) so it can be tried on a doctored copy of a real file
// (the 'each rule catches' block at the end): a rule that can't fail guards nothing.

import { describe, expect, it } from 'vitest';

// every source file as text. vite reads them, so the test needs no node types
const texts = import.meta.glob<string>('/src/**/*.{ts,tsx,css}', { query: '?raw', import: 'default', eager: true });

/** what ships, written by hand: not the tests, and not the generated corpus and world, which are
 * built from the era modules checked here (and are data, megabytes of it) */
const SOURCES = Object.keys(texts)
  .map((p) => p.slice(1))
  .filter((p) => !/\.test\.tsx?$/.test(p) && !p.includes('/generated/'))
  .sort();

// words after which a slash starts a regular expression, not a division
const BEFORE_REGEX = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await']);

/** comments name the sinks they explain away; the rules are about code. so the code without
 * its comments, read the way the language reads it: a `//` or `/*` inside a string, a template
 * or a regular expression is not a comment. css has only block comments, so `url(//host/x)` is
 * kept. a string or regular expression ends at the line's end at the latest, so jsx text with an
 * apostrophe can confuse one line, never the rest of the file. a `//` right after a colon is an
 * address (jsx text can hold one), not a comment. line numbers are kept */
function stripComments(text: string, css = false): string {
  let out = '';
  let i = 0;
  let last = ''; // the last character or word that was not a space
  let depth = 0; // braces open in code
  const holes: number[] = []; // the depth at which each open template ${ } closes
  const copyUntil = (end: (j: number) => boolean) => {
    let j = i + 1;
    while (j < text.length && text[j] !== '\n' && !end(j)) j += text[j] === '\\' ? 2 : 1;
    if (j < text.length && text[j] !== '\n') j++;
    out += text.slice(i, j);
    i = j;
  };
  // from i, inside a template's text, to after its closing backtick or the next ${
  const template = () => {
    let j = i;
    while (j < text.length && text[j] !== '`' && !(text[j] === '$' && text[j + 1] === '{')) j += text[j] === '\\' ? 2 : 1;
    if (text[j] === '`') j += 1;
    else if (j < text.length) {
      j += 2;
      holes.push(depth++);
    }
    out += text.slice(i, j);
    i = j;
    last = '`';
  };
  while (i < text.length) {
    const c = text[i];
    const next = text[i + 1];
    if (c === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2);
      const body = text.slice(i, end < 0 ? text.length : end + 2);
      out += body.includes('\n') ? body.replace(/[^\n]/g, '') : ' ';
      i += body.length;
    } else if (!css && c === '/' && next === '/' && text[i - 1] !== ':') {
      while (i < text.length && text[i] !== '\n') i++;
    } else if (c === '"' || c === "'") {
      copyUntil((j) => text[j] === c);
      last = c;
    } else if (!css && c === '`') {
      out += c;
      i++;
      template();
    } else if (!css && c === '}' && holes.length && holes[holes.length - 1] === depth - 1) {
      holes.pop();
      depth--;
      out += c;
      i++;
      template();
    } else if (!css && c === '/' && (last === '' || /[(,=:[!&|?{};+\-*%<>~^]/.test(last) || BEFORE_REGEX.has(last))) {
      let inClass = false;
      copyUntil((j) => {
        if (text[j] === '[') inClass = true;
        else if (text[j] === ']') inClass = false;
        return text[j] === '/' && !inClass;
      });
      last = '/regex';
    } else if (/[\w$]/.test(c)) {
      const word = /^[\w$]+/.exec(text.slice(i, i + 64))?.[0] ?? c;
      out += word;
      i += word.length;
      last = word;
    } else {
      if (c === '{') depth++;
      else if (c === '}') depth--;
      if (!/\s/.test(c)) last = c;
      out += c;
      i++;
    }
  }
  return out;
}

const CODE: Record<string, string> = Object.fromEntries(SOURCES.map((p) => [p, stripComments(texts[`/${p}`], p.endsWith('.css'))]));

type Rule = (file: string, code: string) => string[];
const where = (code: string, at: number) => code.slice(0, at).split('\n').length;
const each = (code: string, re: RegExp, say: (m: RegExpMatchArray) => string) =>
  [...code.matchAll(re)].map((m) => `line ${where(code, m.index ?? 0)}: ${say(m)}`);

// 1. markup from text, and text run as code. none is used today, so there is no allow list:
// the app builds its dom with react and, for the globe's labels, createElement and textContent
const SINK =
  /dangerouslySetInnerHTML|\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML|document\s*\.\s*write(?:ln)?\b|\bDOMParser\b|createContextualFragment|\beval\s*\(|\bnew\s+Function\b|\bset(?:Timeout|Interval)\s*\(\s*['"`]|\bsrcdoc\b|javascript\s*:|\bwindow\s*\.\s*open\s*\(/gi;
// case matters here: Function( without new, and eval however it is reached ((0, eval)(x), a
// copy of it). a timer handed a variable can't be told from one handed a function by reading
const SINK_CODE = /\bFunction\s*\(|\beval\b/g;
const sinks: Rule = (_f, code) => [
  ...each(code, SINK, (m) => `html sink or code from text: ${m[0]}`),
  ...each(code, SINK_CODE, (m) => `code from text: ${m[0]}`),
];

// 2. requests. the site asks its own origin for a handful of things and nothing else; each
// file that can make a request is named here with what it asks for
const REQUESTERS: Record<string, string> = {
  'src/globe/fetching.ts': 'fetchBytes: the one fetch the globe uses, with a time and size limit',
  'src/lib/earlyEarth.ts': 'the two whole-planet tiles, asked for early and handed to fetchBytes',
  'src/lib/lazyOr.ts': "fetch('/'): has a new build gone live, before reloading for a missing chunk",
};
// and who may call the globe's fetch, for what
const LOADERS: Record<string, string> = {
  'src/globe/tiles.ts': 'imagery tiles under /assets/earth-<set>/',
  'src/globe/stars.ts': 'the star catalogue under /assets/',
  'src/lib/soundtrack.ts': 'the score from the bundled music files under /assets/',
};
// fetch named at all, not only called: const f = fetch would otherwise get past
const REQUEST = /\bfetch\b|\bXMLHttpRequest\b|\bsendBeacon\b|\bWebSocket\b|\bEventSource\b|\bimportScripts\b|\bnew\s+(?:Shared)?Worker\s*\(/g;
const requests: Rule = (file, code) => {
  const out: string[] = [];
  if (!(file in REQUESTERS)) out.push(...each(code, REQUEST, (m) => `a request outside the files that make them: ${m[0]}`));
  else if (file === 'src/lib/lazyOr.ts') {
    for (const m of code.matchAll(/\bfetch\b(\s*\(\s*([^,)]*))?/g)) {
      if (m[2]?.trim() !== "'/'") out.push(`line ${where(code, m.index ?? 0)}: lazyOr may fetch '/' only, not ${m[1] ?? 'through another name'}`);
    }
  }
  if (file !== 'src/globe/fetching.ts' && !(file in LOADERS)) {
    out.push(...each(code, /\bfetchBytes\s*\(/g, (m) => `${m[0]} called outside the globe's loaders`));
  }
  return out;
};

// 3. absolute addresses. a link to the maintainer's profile and the svg namespace (a name, not
// a request); anything else would be a request or a link to another host
const ADDRESSES = ['src/components/ui.tsx https://github.com/deanOcoin', 'src/globe/labels.ts http://www.w3.org/2000/svg'];
const ADDRESS = /(?:\b[a-z][a-z0-9+.-]*:)?\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+[^\s'"`)]*/gi;
const addresses: Rule = (file, code) =>
  [...code.matchAll(ADDRESS)]
    .filter((m) => /^(?:https?:|wss?:|ftp:)?\/\//i.test(m[0]))
    .map((m) => `${file} ${m[0]}`)
    .filter((a) => !ADDRESSES.includes(a));

// 4. a new tab opened without rel=noopener can navigate the page that opened it. every _blank
// has to sit in a jsx tag that also says noopener
function openingTag(code: string, at: number): string | null {
  const start = code.lastIndexOf('<', at);
  if (start < 0 || !/^<[A-Za-z]/.test(code.slice(start, start + 2))) return null;
  let depth = 0;
  let quote = '';
  for (let i = start; i < code.length; i++) {
    const c = code[i];
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '>' && depth === 0) return i >= at ? code.slice(start, i + 1) : null;
  }
  return null;
}
const blank: Rule = (_f, code) =>
  [...code.matchAll(/_blank/g)]
    .filter((m) => {
      const tag = openingTag(code, m.index ?? 0);
      return !tag || !/\brel\s*=\s*\{?\s*['"`][^'"`]*\bnoopener\b/.test(tag);
    })
    .map((m) => `line ${where(code, m.index ?? 0)}: _blank without rel="noopener" in the same tag`);

// 5. regular-expression lookbehind is a syntax error in the browsers just under the build
// target, and a syntax error takes the whole chunk down. tests and scripts may use it
const lookbehind: Rule = (_f, code) => each(code, /\(\?<[=!]/g, (m) => `regular-expression lookbehind: ${m[0]}`);

// 6. what is kept in the browser. every key is here; a new one is a decision, not a side effect
const KEYS = [
  'learnrome:bookmarks', // the september build's saved list, only ever removed
  'learnrome:depth', // how much of an entry was open
  'learnrome:dock', // the panel's side in an older build, only ever removed
  'learnrome:last-event', // where the reader was
  'learnrome:layout', // an old name for dock, only ever removed
  'learnrome:paths', // how far each guided path got
  'learnrome:read', // which entries have been read
  'learnrome:reading-size', // the september build's type size, only ever removed
  'learnrome:recent', // the entries opened lately
  'learnrome:resume', // the september build's last address, only ever removed
  'learnrome:story-pace', // how fast the rulers' stories play: slower, as written or faster
  'learnrome:story-places', // where a story left part way was left, to carry on from
  'learnrome:timeline', // the timeline's frame, era or all
  'learnrome:visited', // whether this is a first visit
  'learnrome:watched', // which rulers' stories have been watched
];
const SESSION_KEYS = ['lr-reloaded-for-chunk']; // lazyOr: reload once for a missing chunk, not again
// storage.ts reads and writes; localStore.ts only names localStorage to tell its own changes from
// sessionStorage's in another tab's storage event; lazyOr.ts keeps its one session key
const STORES = ['src/lib/lazyOr.ts', 'src/lib/localStore.ts', 'src/lib/storage.ts'];
const STORAGE = /\b(?:localStorage|sessionStorage|indexedDB|caches)\b|document\s*\.\s*cookie|navigator\s*\.\s*(?:storage|serviceWorker)|\bCookieStore\b|\bcookieStore\b/g;
const storage: Rule = (file, code) => {
  const out: string[] = [];
  if (!STORES.includes(file)) out.push(...each(code, STORAGE, (m) => `browser storage touched outside storage.ts: ${m[0]}`));
  for (const m of code.matchAll(/['"`](learnrome:[^'"`]*)['"`]/g)) {
    if (!KEYS.includes(m[1])) out.push(`line ${where(code, m.index ?? 0)}: a key not on the list: ${m[1]}`);
  }
  // a key that does not say learnrome: would slip past the line above, so every key handed to
  // the storage helpers is a learnrome: string, a constant holding one, or a parameter passed on
  const consts = new Map([...code.matchAll(/\bconst\s+(\w+)\s*=\s*['"`]([^'"`]*)['"`]/g)].map((m) => [m[1], m[2]]));
  const PASSED_ON: Record<string, string> = { 'src/lib/localStore.ts': 'key', 'src/components/ErrorBoundary.tsx': 'key', 'src/lib/legacyKeys.ts': 'key' };
  for (const m of code.matchAll(/\b(?:readStored|writeStored|removeStored|localStore(?:<[^()]*>)?)\s*\(\s*([^,)]*)/g)) {
    if (/^function\b/.test(code.slice((m.index ?? 0) - 9, m.index ?? 0).trim())) continue;
    const arg = m[1].trim();
    const literal = /^['"`]([^'"`]*)['"`]$/.exec(arg)?.[1] ?? consts.get(arg);
    const ok = literal !== undefined ? KEYS.includes(literal) : PASSED_ON[file] === arg;
    if (!ok) out.push(`line ${where(code, m.index ?? 0)}: stored under a key not on the list: ${arg}`);
  }
  if (file === 'src/lib/lazyOr.ts') {
    for (const m of code.matchAll(/sessionStorage\s*\.\s*\w+\(\s*([^,)]*)/g)) {
      const key = consts.get(m[1].trim()) ?? m[1].trim();
      if (!SESSION_KEYS.includes(key)) out.push(`line ${where(code, m.index ?? 0)}: session key not on the list: ${key}`);
    }
    if (/\blocalStorage\b|indexedDB|cookie/i.test(code)) out.push('lazyOr may use sessionStorage, nothing else');
  }
  return out;
};

const RULES: Record<string, Rule> = { sinks, requests, addresses, blank, lookbehind, storage };

describe('the source', () => {
  it('is all here: the walk sees the app', () => {
    expect(SOURCES.length).toBeGreaterThan(100);
    for (const f of [...Object.keys(REQUESTERS), ...Object.keys(LOADERS), ...STORES, 'src/components/ui.tsx', 'src/globe/labels.ts']) {
      expect(SOURCES, f).toContain(f);
    }
  });

  for (const [name, rule] of Object.entries(RULES)) {
    it(`keeps the rule: ${name}`, () => {
      const problems = Object.entries(CODE).flatMap(([file, code]) =>
        (name === 'addresses' || /\.tsx?$/.test(file) ? rule(file, code) : []).map((p) => (p.startsWith(file) ? p : `${file} ${p}`))
      );
      expect(problems).toEqual([]);
    });
  }

  it('still has every allowed address, key and loader it lists (an unused allowance is a gap)', () => {
    const found = Object.entries(CODE).flatMap(([f, c]) => [...c.matchAll(ADDRESS)].map((m) => `${f} ${m[0]}`));
    for (const a of ADDRESSES) expect(found, a).toContain(a);
    const all = Object.values(CODE).join('\n');
    for (const k of KEYS) expect(all, k).toContain(`'${k}'`);
    for (const f of Object.keys(LOADERS)) expect(CODE[f], f).toMatch(/\bfetchBytes\s*\(/);
    for (const f of Object.keys(REQUESTERS)) expect(CODE[f], f).toMatch(/\bfetch\s*\(/);
  });
});

// each rule tried on a copy of a real file with one line added, in memory. if one of these
// passes, the rule above it has stopped seeing what it was written to see
describe('each rule catches', () => {
  const base = 'src/components/ErrorBoundary.tsx';
  const plus = (line: string) => `${CODE[base]}\n${line}\n`;
  const fails = (rule: Rule, line: string, file = base) => expect(rule(file, plus(line)), line).not.toEqual([]);
  const holds = (rule: Rule, line: string, file = base) => expect(rule(file, plus(line)), line).toEqual([]);

  it('the base file, untouched, passes them all', () => {
    for (const rule of Object.values(RULES)) expect(rule(base, CODE[base])).toEqual([]);
  });

  it('html sinks and code from text', () => {
    for (const line of [
      '<div dangerouslySetInnerHTML={{ __html: x }} />',
      'el.innerHTML = x;',
      'el.outerHTML = x;',
      "el.insertAdjacentHTML('beforeend', x);",
      'document.write(x);',
      "new DOMParser().parseFromString(x, 'text/html');",
      'range.createContextualFragment(x);',
      'eval(x);',
      "new Function('return 1');",
      "setTimeout('go()', 10);",
      'setInterval(`go()`, 10);',
      '<iframe srcdoc={x} />',
      '<a href="javascript:void(0)">x</a>',
      "window.open('/x');",
      "Function('return 1')();",
      '(0, eval)(x);',
      'const run = eval;',
    ])
      fails(sinks, line);
    holds(sinks, 'setTimeout(() => go(), 10);');
    holds(sinks, 'const f = function (x: number) { return x; };');
    // a comment that names a sink is not a sink
    expect(sinks(base, stripComments(plus('// innerHTML is never used here\n/* nor eval( */')))).toEqual([]);
  });

  it('requests', () => {
    for (const line of [
      "fetch('/x');",
      "fetch('https://elsewhere.example/');",
      'new XMLHttpRequest();',
      "navigator.sendBeacon('/x', d);",
      "new WebSocket('wss://x');",
      "new EventSource('/x');",
      "new Worker('/w.js');",
      "fetchBytes('/x', 1, 2);",
      "const get = fetch;\nget('/x');",
      "const get = window['fetch'];",
    ])
      fails(requests, line);
    fails(requests, "fetch('/other', { cache: 'no-store' });", 'src/lib/lazyOr.ts');
    fails(requests, "const get = fetch;\nget('https://elsewhere.example/');", 'src/lib/lazyOr.ts');
    holds(requests, "fetchBytes('/sky/stars.bin', 1, 2);", 'src/globe/stars.ts');
  });

  it('absolute addresses', () => {
    fails(addresses, "const u = 'https://elsewhere.example/beacon';");
    fails(addresses, "const u = '//cdn.example.net/x.js';");
    fails(addresses, '<a href="https://github.com/someone-else">x</a>');
    holds(addresses, "const u = '/events/cannae-216bce/';");
  });

  it('a new tab without noopener', () => {
    fails(blank, '<a href="/x" target="_blank">x</a>');
    fails(blank, '<a href="/x" target="_blank" rel="noreferrer">x</a>');
    fails(blank, "a.target = '_blank';");
    holds(blank, '<a href="/x" target="_blank" rel="noopener">x</a>');
    holds(blank, '<a\n  href={`/events/${id}/`}\n  target="_blank"\n  rel="noopener noreferrer"\n>x</a>');
  });

  it('lookbehind', () => {
    fails(lookbehind, 'const r = /(?<=a)b/;');
    fails(lookbehind, "const r = new RegExp('(?<!a)b');");
    holds(lookbehind, 'const r = /(?<year>\\d+)/;');
  });

  // the rules read the code with its comments taken out, so a stripper that takes out too much
  // hides code from all of them
  it('comments, and only comments, are taken out', () => {
    const strip = (line: string) => stripComments(plus(line));
    for (const line of [
      "const s = '/*';\nel.innerHTML = x;\nconst t = '*/';",
      'const s = "a // b"; el.innerHTML = x;',
      "const r = /['\"]/; el.innerHTML = x;",
      'const r = /\\/\\//; el.innerHTML = x;',
      'const t = `${a /* x */}`; el.innerHTML = x;',
      'const t = `a ${`b ${c}`} //`; el.innerHTML = x;',
    ])
      expect(sinks(base, strip(line)), line).not.toEqual([]);
    for (const line of ["switch (x) {\n  case 'a': // innerHTML\n    break;\n}", '<div>{/* innerHTML */}</div>', 'el.x = 1; /* eval( */']) {
      expect(sinks(base, strip(line)), line).toEqual([]);
    }
    // an address in jsx text is code, not a comment
    expect(addresses(base, strip('<p>see https://elsewhere.example/x</p>'))).not.toEqual([]);
    // css has no line comments: a protocol-relative url stays for the address rule to see
    const css = stripComments('.a { background: url(//cdn.example.net/x.png); } /* a note */', true);
    expect(css).toContain('url(//cdn.example.net/x.png)');
    expect(addresses('src/x.css', css)).not.toEqual([]);
    // line numbers hold, so a problem is reported where it is
    expect(stripComments('/* one\n two */\n// three\nx').split('\n')).toEqual(['', '', '', 'x']);
  });

  it('storage', () => {
    fails(storage, "localStorage.setItem('learnrome:depth', '1');");
    fails(storage, "document.cookie = 'a=1';");
    fails(storage, "writeStored('learnrome:tracking-id', '1');");
    fails(storage, "writeStored('anything', '1');");
    fails(storage, "const K = 'other';\nreadStored(K);");
    fails(storage, "sessionStorage.setItem('other', '1');", 'src/lib/lazyOr.ts');
    holds(storage, "writeStored('learnrome:depth', '1');");
    holds(storage, "const LS = 'learnrome:read';\nreadStored(LS);");
  });
});
