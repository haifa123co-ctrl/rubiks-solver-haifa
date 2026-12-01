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
const TIME_PER_INSTANCE = 5_000; // 5 seconds per instance

for (const id of ids) {
  const cubeTxt = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(cubeTxt);

  mkdirSync(join(O, id), { recursive: true });

  if (!cube) {
    writeFileSync(join(O, id, 'solution.txt'), '\n');
    continue;
  }

  // Try increasing budgets, keep best solution
  let bestMoves: number[] | null = null;
  const budgets = [20_000_000, 70_000_000];
  
  for (const budget of budgets) {
    const { moves } = solve(cube, { maxLength: 22, nodes: budget, first: false });
    if (moves && moves.length > 0) {
      if (!bestMoves || moves.length < bestMoves.length) {
        bestMoves = moves;
      }
    }
    // Early exit if we found a short solution
    if (bestMoves && bestMoves.length <= 17) break;
  }

  if (bestMoves && bestMoves.length > 0) {
    writeFileSync(join(O, id, 'solution.txt'), bestMoves.map(moveName).join(' ') + '\n');
  } else {
    writeFileSync(join(O, id, 'solution.txt'), '\n');
  }
}
