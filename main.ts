// Rubik's Cube solver for make.fun rubiks-cube-solver-01
// Two-phase (Kociemba/cubejs) with optimized node budget

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();

const ids = readdirSync(I).sort();
const NODES_PER_INSTANCE = 50_000_000;

for (const id of ids) {
  const cubeTxt = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(cubeTxt);

  mkdirSync(join(O, id), { recursive: true });

  if (!cube) {
    writeFileSync(join(O, id, 'solution.txt'), '\n');
    continue;
  }

  const { moves } = solve(cube, { maxLength: 22, nodes: NODES_PER_INSTANCE, first: false });

  if (moves && moves.length > 0) {
    writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
  } else {
    writeFileSync(join(O, id, 'solution.txt'), '\n');
  }
}
