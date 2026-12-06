import { CanvasTexture, ExtrudeGeometry, Path, RepeatWrapping, Shape, ShapeGeometry, SRGBColorSpace } from 'three';
import type { Messages } from '@/i18n/messages';

export type BadgeLabels = Messages['badge'];
export const CARD = { width: 2.3, height: 3.25, attachment: 1.9 };

function outline() {
  const w = CARD.width / 2, h = CARD.height / 2, r = .09;
  const shape = new Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h); shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r); shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h); shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r); shape.quadraticCurveTo(-w, -h, -w + r, -h);
  const slot = new Path();
  slot.absellipse(0, 1.49, .22, .032, 0, Math.PI * 2, true);
  shape.holes.push(slot);
  return shape;
}

function canvas(width: number, height: number) {
  const element = document.createElement('canvas');
  element.width = width; element.height = height;
  const context = element.getContext('2d');
  if (!context) throw new Error('Badge texture canvas unavailable');
  return { element, context };
}
function texture(element: HTMLCanvasElement) {
  const map = new CanvasTexture(element); map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
  return map;
}

/** Original geometry and textures; no external models, HDRIs, fonts, or reference assets. */
export function createBadgeAssets(image: HTMLImageElement, labels: BadgeLabels) {
  const front = canvas(768, 1080), back = canvas(768, 1080), weave = canvas(64, 128);
  const f = front.context;
  f.fillStyle = '#e8e9ed'; f.fillRect(0, 0, 768, 1080);
  const photoWidth = 716, photoHeight = photoWidth * image.naturalHeight / image.naturalWidth;
  f.drawImage(image, 26, 90, photoWidth, photoHeight);
  const b = back.context;
  const gradient = b.createLinearGradient(0, 0, 768, 1080);
  gradient.addColorStop(0, '#211e32'); gradient.addColorStop(1, '#0d0d18');
  b.fillStyle = gradient; b.fillRect(0, 0, 768, 1080);
  b.strokeStyle = '#a78bfa18'; b.lineWidth = 1;
  for (let x = 0; x < 768; x += 48) { b.beginPath(); b.moveTo(x, 0); b.lineTo(x, 1080); b.stroke(); }
  for (let y = 0; y < 1080; y += 48) { b.beginPath(); b.moveTo(0, y); b.lineTo(768, y); b.stroke(); }
  b.fillStyle = '#f5f3fb'; b.font = '750 105px Arial, sans-serif'; b.fillText('CHRIS', 72, 265);
  b.fillStyle = '#ad8af5'; b.fillText('.', 400, 265);
  b.fillStyle = '#f5f3fb'; b.font = '600 52px Arial, sans-serif'; b.fillText('Ulugbek', 72, 460); b.fillText('Toshtemirov', 72, 530);
  b.fillStyle = '#bdb6ce'; b.font = '400 32px Arial, sans-serif'; b.fillText(labels.role, 72, 635); b.fillText(labels.aiRole, 72, 686);
  b.fillStyle = '#ad8af5'; b.font = '500 64px monospace'; b.fillText('</>', 72, 946);
  b.fillRect(560, 925, 136, 4);
  const w = weave.context;
  w.fillStyle = '#16171b'; w.fillRect(0, 0, 64, 128);
  for (let x = 0; x < 64; x += 4) {
    w.fillStyle = x % 8 ? '#292a30' : '#1e1f25'; w.fillRect(x, 0, 1, 128);
    for (let y = 0; y < 128; y += 4) { w.fillStyle = (x + y) % 8 ? '#303137' : '#101115'; w.fillRect(x, y, 3, 1); }
  }
  const frontMap = texture(front.element), backMap = texture(back.element), strapMap = texture(weave.element);
  strapMap.wrapS = strapMap.wrapT = RepeatWrapping; strapMap.repeat.set(1, 7);
  const face = new ShapeGeometry(outline(), 12);
  const uv = face.getAttribute('uv'), positions = face.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (positions.getX(i) + CARD.width / 2) / CARD.width, (positions.getY(i) + CARD.height / 2) / CARD.height);
  const edge = new ExtrudeGeometry(outline(), { depth: .055, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: .014, bevelThickness: .01, curveSegments: 12 });
  edge.translate(0, 0, -.0275);
  return { frontMap, backMap, strapMap, face, edge, dispose() { frontMap.dispose(); backMap.dispose(); strapMap.dispose(); face.dispose(); edge.dispose(); } };
}
export type BadgeAssets = ReturnType<typeof createBadgeAssets>;
