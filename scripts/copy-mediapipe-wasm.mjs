// Kopiert die vorkompilierte MediaPipe-WASM-Runtime aus der npm-Dependency
// @mediapipe/tasks-vision nach public/, damit sie offline mitgebündelt wird.
//
// Die Dateien sind reiner Vendor-Content (reproduzierbar aus der in package.json
// gepinnten Version) und werden deshalb NICHT ins Git eingecheckt, sondern hier
// bei jedem `npm install` (postinstall) und vor jedem `build` erzeugt.
//
// Das BlazeFace-Modell (public/models/*.tflite) ist dagegen small und liegt
// bewusst im Repo — es wird hier nicht angefasst.

import { copyFile, mkdir, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = resolve(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const dstDir = resolve(root, 'public/mediapipe/wasm');

/** Simd- und Nosimd-Runtime, die der FilesetResolver zur Laufzeit auswählt. */
const FILES = [
  'vision_wasm_internal.js',
  'vision_wasm_internal.wasm',
  'vision_wasm_nosimd_internal.js',
  'vision_wasm_nosimd_internal.wasm',
];

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  if (!(await exists(srcDir))) {
    console.warn(
      '[copy-mediapipe-wasm] @mediapipe/tasks-vision nicht gefunden — übersprungen. ' +
        'Nach `npm install` erneut ausführen.'
    );
    return;
  }
  await mkdir(dstDir, { recursive: true });
  for (const file of FILES) {
    await copyFile(resolve(srcDir, file), resolve(dstDir, file));
  }
  console.log(`[copy-mediapipe-wasm] ${FILES.length} WASM-Datei(en) nach public/mediapipe/wasm/ kopiert.`);
}

main().catch((cause) => {
  console.error('[copy-mediapipe-wasm] fehlgeschlagen:', cause);
  process.exit(1);
});
