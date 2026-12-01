// Rubik's Cube solver for make.fun rubiks-cube-solver-01
// Two-phase (Kociemba/cubejs) with time-based budget

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();

const ids = readdirSync(I).sort();
const TOTAL_TIME_MS = 50_000;
const timePerInstance = TOTAL_TIME_MS / ids.length;

for (const id of ids) {
  const cubeTxt = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(cubeTxt);

  mkdirSync(join(O, id), { recursive: true });

  if (!cube) {
    writeFileSync(join(O, id, 'solution.txt'), '\n');
    continue;
  }

  const startTime = Date.now();
  const deadline = startTime + timePerInstance;

  // Single solve call with high node budget and time deadline
  const { moves } = solve(cube, { maxLength: 22, nodes: 500_000_000, first: false, deadline });

  if (moves && moves.length > 0) {
    writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
  } else {
    writeFileSync(join(O, id, 'solution.txt'), '\n');
  }
}
