/**
 * Registr skutečné herní grafiky použité jako ikony (výřezy ze sprite sheetů v public/game, plní `npm run import-assets`).
 * x, y, w, h = výřez v pixelech; sw, sh = celý rozměr PNG (kvůli background-size). Všechno se kreslí 1× / celočíselně.
 * Co ve hře svůj obrázek nemá (výslech, skener těla, váha), tu zůstává vlastní vektorová ikona jako záloha.
 */
export interface SpriteDef { file: string; x: number; y: number; w: number; h: number; sw: number; sh: number }

const btn = (file: string, w: number): SpriteDef => ({ file, x: 0, y: 0, w, h: 30, sw: w, sh: 90 }); // tlačítka: 3 stavy po 30 px, bereme první
const emo = (row: number): SpriteDef => ({ file: 'Emotions', x: 0, y: row * 30, w: 30, h: 30, sw: 30, sh: 240 }); // 8 kulatých ikon 30×30
const apt = (col: number): SpriteDef => ({ file: 'ApartmentClass', x: col * 40, y: 0, w: 40, h: 30, sw: 160, sh: 30 }); // třídy bytů 8,7,6,5

export const SPRITES: Record<string, SpriteDef | SpriteDef[]> = {
  // nástroje na stránce dne
  'tool:inspect': btn('SearchButton', 71),
  'tool:fingerprints': btn('FingerprintButton', 95),
  'tool:detain': btn('DetainButton', 71),
  'tool:reasonStamp': btn('ReasonButton', 72),
  'tool:stamps': [
    { file: 'StampBotApproved', x: 0, y: 26, w: 75, h: 26, sw: 75, sh: 65 },
    { file: 'StampBotDenied', x: 0, y: 26, w: 75, h: 26, sw: 75, sh: 65 },
  ],
  'tool:rulebook': { file: 'Upgrades', x: 0, y: 45, w: 45, h: 15, sw: 45, sh: 90 },
  'tool:bulletin': { file: 'papers/BulletinInnerNews', x: 25, y: 0, w: 100, h: 30, sw: 150, sh: 200 },
  'tool:transcript': { file: 'papers/TranscriptInner', x: 25, y: 0, w: 100, h: 30, sw: 150, sh: 200 },
  'tool:confiscate': { file: 'Filer', x: 0, y: 6, w: 100, h: 22, sw: 190, sh: 210 },
  'tool:locker': { file: 'RifleTranq', x: 0, y: 0, w: 100, h: 22, sw: 186, sh: 170 }, // „USPÁVACÍ" (zbraň ve skříňce od dne 16)
  // večerní rozpočet: ikony potřeb rodiny z obrazovky „Emotions"
  'cost:food': emo(7), // HLAD
  'cost:heat': emo(3), // ZIMA
  'cost:medicine': emo(4), // NEMOC
  // byty (reference)
  'apt:8': apt(0),
  'apt:7': apt(1),
  'apt:6': apt(2),
  'apt:5': apt(3),
};
