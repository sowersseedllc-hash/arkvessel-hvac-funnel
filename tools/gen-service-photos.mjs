// Generates the six "Our Services" photos for page 3 with the Gemini image API, then compresses them for mobile.
//   $env:GEMINI_API_KEY = '<key>' ; npm i sharp ; node tools/gen-service-photos.mjs [model]
// The key is read from the environment only. Never commit it.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const KEY = process.env.GEMINI_API_KEY; if (!KEY) { console.error('Set GEMINI_API_KEY first.'); process.exit(1); }
const MODEL = process.argv[2] || 'gemini-2.5-flash-image';
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', 'assets', 'hvac', 's');
fs.mkdirSync(OUT, { recursive: true });
const STYLE = 'Candid documentary photograph taken on a phone by a local HVAC company at a real customer home. Natural daylight, natural full color, true-to-life skin and fabric texture, slight imperfect framing, shallow depth of field. Not posed, not a stock-photo look, not glossy, no color grading, no filters, no text, no watermark, no logos. People are working, faces turned away or looking down at the work, no masks, no face coverings. Technicians wear a plain gray polo shirt and work pants. American suburban home.';
const SHOTS = {
  'svc-repair': 'A technician kneeling at the outdoor air conditioner condenser beside a single-family house, connecting a manifold gauge set with hoses, tools on the grass beside him. Side yard, siding, a few shrubs.',
  'svc-install': 'A brand new air conditioner condenser on a fresh concrete pad beside a single-family house, with a technician crouched beside it connecting the copper line set to the unit. Shipping wrap partly removed, a hand truck nearby.',
  'svc-furnace': 'A technician at a gas furnace in a home garage utility corner, access panel off, shining a flashlight inside while checking the burners. Water heater and shelves visible in the background.',
  'svc-maint': 'A technician cleaning the evaporator coil and changing the air filter on a home air handler in a utility closet, holding a dirty pleated filter in one hand, a new filter on the floor beside him.',
  'svc-duct': 'Residential attic with insulated flexible round ductwork and a metal plenum running across the joists, pink fiberglass insulation, wood rafters, a technician in a gray polo seen from behind sealing a duct joint with a headlamp on. Real house attic, not commercial.',
  'svc-mini': 'A ductless mini-split indoor unit mounted high on the wall of a lived-in bedroom or living room, soft daylight from a window, a sofa or bed partly visible, a few personal items. Wide natural framing of the room.'
};
async function gen(prompt) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt + ' ' + STYLE + ' Landscape 3:2 framing.' }] }], generationConfig: { responseModalities: ['IMAGE'] } }) });
  const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j.error || j).slice(0, 300));
  const part = (j.candidates?.[0]?.content?.parts || []).find(p => p.inlineData); if (!part) throw new Error('no image in response');
  return Buffer.from(part.inlineData.data, 'base64');
}
for (const [name, p] of Object.entries(SHOTS)) {
  try {
    const raw = await gen(p); fs.writeFileSync(path.join(OUT, name + '.raw.png'), raw);
    await sharp(raw).resize(820, 547, { fit: 'cover' }).jpeg({ quality: 72, mozjpeg: true }).toFile(path.join(OUT, name + '.jpg'));
    console.log('ok', name, Math.round(fs.statSync(path.join(OUT, name + '.jpg')).size / 1024) + 'KB');
  } catch (e) { console.log('FAIL', name, e.message); }
}
