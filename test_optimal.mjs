import { readFileSync } from 'node:fs';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { optimalSolve } from './optimal.mjs';

initTables();

// Test on all practice instances
for (const id of ['i001', 'i002', 'i003', 'i004', 'i005']) {
  const facelets = readFileSync(`/root/bounties/rubiks/rubiks-cube-solver-01-run-20261129-kit/practice/input/${id}/cube.txt`, 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  
  const tp = solve(cube, { maxLength: 22, nodes: 50000000, first: false });
  const tpLen = tp.moves ? tp.moves.length : -1;
  
  // Try optimal with increasing depth
  const t0 = Date.now();
  const opt = optimalSolve(cube, 14, 50000000);
  const optLen = opt.moves ? opt.moves.length : -1;
  const time = Date.now() - t0;
  
  console.log(`${id}: two-phase=${tpLen}, optimal=${optLen} (${opt.nodes} nodes, ${time}ms)`);
}
