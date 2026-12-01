// Rubik's Cube solver for make.fun rubiks-cube-solver-01
// Uses Herbert Kociemba's two-phase algorithm (ported from cubejs 1.3.2)

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, parseMoves, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Initialize two-phase tables once (takes ~1 second)
initTables();

// Node budget: 60 seconds wall for 10 instances, so ~6s per instance
// The solver counts nodes, not time. A typical search for ~20 moves takes ~100k nodes.
// Let's allocate ~500k nodes per instance as a budget.
const NODES_PER_INSTANCE = 100_000_000;

const ids = readdirSync(I).sort();

for (const id of ids) {
  const cubeTxt = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(cubeTxt);
  
  if (!cube) {
    console.error(`Invalid cube for ${id}: ${cubeTxt}`);
    mkdirSync(join(O, id), { recursive: true });
    writeFileSync(join(O, id, 'solution.txt'), '\n');
    continue;
  }

  // Solve with node budget; maxLength 22 covers scramble lengths up to 24
  const { moves } = solve(cube, { maxLength: 22, nodes: NODES_PER_INSTANCE, first: false });
  
  mkdirSync(join(O, id), { recursive: true });
  
  if (!moves) {
    // No solution found within budget - write empty
    writeFileSync(join(O, id, 'solution.txt'), '\n');
  } else {
    const solution = moves.map(moveName).join(' ');
    writeFileSync(join(O, id, 'solution.txt'), solution + '\n');
  }
}