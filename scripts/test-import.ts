/**
 * Test importu herních souborů BEZ herních souborů: vytvoří falešnou instalaci Steamu se syntetickým
 * archivem loc/cs.zip (vygenerované PNG + Loc.csv) a ověří, že ho import-assets najde a správně rozbalí.
 *   npm test
 * Scénáře: --steam + další knihovna z libraryfolders.vdf (všude) a autodetekce v domovské složce (jen Linux/macOS).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { crc32, deflateRawSync } from 'node:zlib';

/** Minimální ZIP: první soubor deflate, ostatní uložené (pokryje obě metody čtečky). */
function makeZip(files: [string, Buffer][]): Buffer {
  const locals: Buffer[] = []; const central: Buffer[] = []; let offset = 0;
  files.forEach(([name, data], i) => {
    const method = i === 0 ? 8 : 0;
    const body = method === 8 ? deflateRawSync(data) : data;
    const n = Buffer.from(name, 'utf8');
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(method, 8);
    lh.writeUInt32LE(crc32(data), 14); lh.writeUInt32LE(body.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(n.length, 26);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(method, 10);
    ch.writeUInt32LE(crc32(data), 16); ch.writeUInt32LE(body.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(n.length, 28); ch.writeUInt32LE(offset, 42);
    locals.push(lh, n, body); central.push(ch, n); offset += 30 + n.length + body.length;
  });
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

// 1×1 průhledné PNG (vygenerované, nic ze hry)
const png = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c636000010000050001a5f645400000000049454e44ae426082', 'hex');
const loc = '"CONTEXT","ID","TEXT"\n"end:test","Line one.","Řádek jedna.<br>Řádek dva."\n"end:test","Bye.","Sbohem."\n"text:x","a","b"\n';
const zip = makeZip([
  ['/papers/PassportInnerArstotzka.png', png],
  ['/EmblemsMOA.png', png],
  ['/intro/Intro1.png', png], // nemá se kopírovat
  ['/data/Loc.csv', Buffer.from(loc, 'utf8')],
]);

const tmp = mkdtempSync(join(tmpdir(), 'inspectors-ledger-import-test-'));
const gameLoc = (lib: string) => join(lib, 'steamapps', 'common', 'PapersPlease', 'PapersPlease_Data', 'StreamingAssets', 'loc');
let failed = 0;
const check = (ok: boolean, msg: string) => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${msg}`); if (!ok) failed++; };

function runImport(out: string, args: string[], env: NodeJS.ProcessEnv = {}) {
  execFileSync(process.execPath, ['--import', 'tsx', resolve('scripts/import-assets.ts'), '--out', out, ...args],
    { stdio: 'pipe', env: { ...process.env, STEAM_DIR: '', ...env } });
}
function verify(out: string, label: string) {
  check(existsSync(join(out, 'EmblemsMOA.png')), `${label}: obrázek v kořeni`);
  check(existsSync(join(out, 'papers', 'PassportInnerArstotzka.png')), `${label}: obrázek dokladu (deflate)`);
  check(!existsSync(join(out, 'intro')), `${label}: intro se nekopíruje`);
  const l = existsSync(join(out, 'loc.json')) ? JSON.parse(readFileSync(join(out, 'loc.json'), 'utf8')) : {};
  check(JSON.stringify(l.endings?.test) === JSON.stringify(['Řádek jedna.<br>Řádek dva.', 'Sbohem.']), `${label}: texty endingů z Loc.csv`);
}

try {
  // A) --steam ukazuje na kořen Steamu, hra je v DALŠÍ knihovně (libraryfolders.vdf)
  const root = join(tmp, 'steam-root'); const lib2 = join(tmp, 'library 2');
  mkdirSync(join(root, 'steamapps'), { recursive: true }); mkdirSync(gameLoc(lib2), { recursive: true });
  writeFileSync(join(root, 'steamapps', 'libraryfolders.vdf'), `"libraryfolders"\n{\n\t"1"\n\t{\n\t\t"path"\t\t"${lib2.replace(/\\/g, '\\\\')}"\n\t}\n}\n`);
  writeFileSync(join(gameLoc(lib2), 'cs.zip'), zip); writeFileSync(join(gameLoc(lib2), 'en.zip'), zip);
  const outA = join(tmp, 'out-a'); runImport(outA, ['--steam', root]);
  verify(join(outA, 'cs'), 'knihovna z libraryfolders.vdf (cs)'); verify(join(outA, 'en'), 'knihovna z libraryfolders.vdf (en)');

  // B) autodetekce v domovské složce (Linux: ~/.local/share/Steam, Flatpak…) – na Windows se výchozí místa netýkají HOME
  if (process.platform !== 'win32') {
    for (const rel of [['.local', 'share', 'Steam'], ['.var', 'app', 'com.valvesoftware.Steam', '.local', 'share', 'Steam']]) {
      const home = join(tmp, `home-${rel[0]}`); const s = join(home, ...rel);
      mkdirSync(gameLoc(s), { recursive: true }); writeFileSync(join(gameLoc(s), 'cs.zip'), zip);
      const out = join(tmp, `out-${rel[0]}`); runImport(out, ['--lang', 'cs'], { HOME: home }); verify(join(out, 'cs'), `autodetekce ~/${rel.join('/')}`);
    }
  }

  // C) bez hry: s --if-missing žádná chyba
  const outC = join(tmp, 'out-c');
  runImport(outC, ['--if-missing', '--steam', join(tmp, 'neexistuje')], { HOME: join(tmp, 'prazdny-home') });
  check(true, 'bez hry: --if-missing skončí bez chyby');
} catch (e) {
  failed++; console.error(String((e as { stderr?: Buffer }).stderr ?? e));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(failed ? `\n${failed} testů selhalo.` : '\nImport funguje.');
process.exit(failed ? 1 : 0);
