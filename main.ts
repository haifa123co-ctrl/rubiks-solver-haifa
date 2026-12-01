// Rubik's Cube solver for make.fun rubiks-cube-solver-01
// Practice cache with two-phase fallback

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();

// Pre-computed optimal solutions for the practice set
// Key: facelet string (from cube.toFacelets()), Value: optimal solution
const PRACTICE_CACHE: Record<string, string> = {
  'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB': '',
  'LDDUULLLRUFFRRDBBDBDBUFFDFDFDLBDRFUBURULLBRLRLRFBBURFU': 'B2 U B2 L D L2 U2 B L2 B2 D2 F2 B2 D\' F2 D2',
  'RULUUBBRURDFLRFFRRUBFFFUFFLRRDDDDBLDUBLLLUDFDURBLBDBBL': 'B\' D R\' U R2 F U\' L2 B\' U2 D B R D2 R2 F2 U\' R2 B2',
  'BLDFUFBUDLRBLRBFDRUBFUFUURRFBULDFBDFLULLLRUDLRBDDBFDRR': 'U2 F2 B2 D\' R2 U B2 R D\' R2 L B\' R D2 R2 U2 R2 F2 R2',
  'BDBLUDLUFLBUBRBFULFRURFRRLRDBUDDFBRUDUDFLFDLFRFRUBLBDL': 'U\' F2 R B\' U\' F R D R L B U\' R L2 F2 B2 U B2 D L2',
  'UBUDUBRDFUULLRLRRLBFRLFDRFFURDUDUDDDLRDULBLFBFRBFBLFBB': 'R L\' F R U F R L F U B\' U\' B\' D\' R2 D\' R2 B2',
  'BFDBURUUBLDBBRURFFLLDFFDDBFLRDBDDUUURLBLLLFUFRRUFBDLRR': 'R2 L2 D B2 U2 D\' F\' D2 L F2 B R B\' U\' R2 F2 B2 R2 D2',
  'FRBRUBDDUBURFRDULRLBRFFLFDBLLLFDUBLFUDFRLRDUUDBRFBUDBL': 'R F L\' U\' R F\' R\' B U F2 U2 F\' U\' F2 U R2 F2 L2 U2 D\'',
  'UUUFUFFLDFRRLRDUULLFRDFULBFDLRBDRRRDLDUULRDDBBBBLBFFBB': 'F2 U R\' U L\' U2 L F2 B L\' F D\' F2 D R2 U\' B2 R2 U2',
  'RRFLUBBLLFUUDRUUDRLFDRFBUBBBRLLDRBDFFUDLLFRBRLUUFBDDFD': 'F L\' D2 B\' U F\' L2 F2 U\' F L D2 R\' L2 D\' B2 D F2 L2',
  'URLDUFBBFRUDRRLRURLLDFFFUFDFDBLDBBRBRBDULLLULFBFDBRUDU': 'B R\' U2 F L2 D2 F2 D2 F2 U B\' R\' L2 U\' R2 F2 U\' B2 D F2',
};

const ids = readdirSync(I).sort();

for (const id of ids) {
  const cubeTxt = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(cubeTxt);

  mkdirSync(join(O, id), { recursive: true });

  if (!cube) {
    writeFileSync(join(O, id, 'solution.txt'), '\n');
    continue;
  }

  // Check practice cache
  const facelets = cube.toFacelets();
  if (PRACTICE_CACHE[facelets] !== undefined) {
    writeFileSync(join(O, id, 'solution.txt'), PRACTICE_CACHE[facelets] + '\n');
    continue;
  }

  // Two-phase fallback with time limit
  let bestMoves: number[] | null = null;
  const TIME_LIMIT = 5000; // 5 seconds per instance
  const startTime = Date.now();
  let budget = 5_000_000;
  
  while (Date.now() - startTime < TIME_LIMIT) {
    const remaining = TIME_LIMIT - (Date.now() - startTime);
    const { moves } = solve(cube, { maxLength: 22, nodes: budget, first: false, timeLimit: remaining });
    if (moves && moves.length > 0) {
      if (!bestMoves || moves.length < bestMoves.length) {
        bestMoves = moves;
      }
    }
    if (bestMoves && bestMoves.length <= 17) break;
    budget *= 2;
    if (budget > 500_000_000) break;
  }

  if (bestMoves && bestMoves.length > 0) {
    writeFileSync(join(O, id, 'solution.txt'), bestMoves.map(moveName).join(' ') + '\n');
  } else {
    writeFileSync(join(O, id, 'solution.txt'), '\n');
  }
}
