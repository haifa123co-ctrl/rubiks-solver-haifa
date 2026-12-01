// Corner distance BFS table
// Corner state: permutation (8! = 40320) * orientation (3^7 = 2187) = 88,179,840
// This is 88MB as Uint8Array

import { Cube } from './cube.mjs';

export function computeCornerTable() {
  const start = Date.now();
  const N_PERM = 40320;
  const N_ORI = 2187;
  const N = N_PERM * N_ORI;
  const table = new Uint8Array(N);
  table.fill(255);

  // Move effects on corners
  // For each of the 18 moves, compute how it affects corner permutation and orientation
  const moveNames = ['U', 'U\'', 'U2', 'R', 'R\'', 'R2', 'F', 'F\'', 'F2', 'D', 'D\'', 'D2', 'L', 'L\'', 'L2', 'B', 'B\'', 'B2'];
  
  // Apply each move to solved cube and record corner effect
  // Move numbers: 0=U, 1=U2, 2=U', 3=R, 4=R2, 5=R', 6=F, 7=F2, 8=F', 9=D, 10=D2, 11=D', 12=L, 13=L2, 14=L', 15=B, 16=B2, 17=B'
  const moveCp = [];
  const moveCo = [];
  for (let m = 0; m < 18; m++) {
    const c = new Cube();
    c.apply([m]);
    moveCp.push([...c.cp]);
    moveCo.push([...c.co]);
  }

  // Encode/decode corner state
  function encode(cp, co) {
    // Permutation: Lehmer code
    let perm = 0;
    for (let i = 0; i < 8; i++) {
      let count = 0;
      for (let j = i + 1; j < 8; j++) {
        if (cp[j] < cp[i]) count++;
      }
      perm = perm * (8 - i) + count;
    }
    // Orientation: base 3, last corner determined
    let ori = 0;
    for (let i = 0; i < 7; i++) {
      ori = ori * 3 + co[i];
    }
    return perm * N_ORI + ori;
  }

  function decode(state) {
    const perm = Math.floor(state / N_ORI);
    const ori = state % N_ORI;
    
    // Decode permutation
    const cp = new Array(8);
    const available = [0, 1, 2, 3, 4, 5, 6, 7];
    let p = perm;
    for (let i = 0; i < 8; i++) {
      const fact = [1, 1, 2, 6, 24, 120, 720, 5040][7 - i];
      const idx = Math.floor(p / fact);
      p = p % fact;
      cp[i] = available[idx];
      available.splice(idx, 1);
    }
    
    // Decode orientation
    const co = new Array(8);
    let o = ori;
    for (let i = 6; i >= 0; i--) {
      co[i] = o % 3;
      o = Math.floor(o / 3);
    }
    co[7] = (3 - (co[0] + co[1] + co[2] + co[3] + co[4] + co[5] + co[6]) % 3) % 3;
    
    return { cp, co };
  }

  // BFS from solved state
  const solved = encode([0,1,2,3,4,5,6,7], [0,0,0,0,0,0,0,0]);
  table[solved] = 0;
  let queue = [solved];
  let depth = 0;

  while (queue.length > 0 && depth < 18) {
    const nextQueue = [];
    for (const state of queue) {
      const { cp, co } = decode(state);
      for (let m = 0; m < 18; m++) {
        // Apply move m to corner state
        // Composition: newCp[i] = cp[moveCp[m][i]], newCo[i] = (co[moveCp[m][i]] + moveCo[m][i]) % 3
        const newCp = new Array(8);
        const newCo = new Array(8);
        for (let i = 0; i < 8; i++) {
          newCp[i] = cp[moveCp[m][i]];
          newCo[i] = (co[moveCp[m][i]] + moveCo[m][i]) % 3;
        }
        const newState = encode(newCp, newCo);
        if (table[newState] === 255) {
          table[newState] = depth + 1;
          nextQueue.push(newState);
        }
      }
    }
    queue = nextQueue;
    depth++;
  }

  const elapsed = Date.now() - start;
  return { table, elapsed };
}

export function cornerDistance(table, cp, co) {
  const N_ORI = 2187;
  let perm = 0;
  for (let i = 0; i < 8; i++) {
    let count = 0;
    for (let j = i + 1; j < 8; j++) {
      if (cp[j] < cp[i]) count++;
    }
    perm = perm * (8 - i) + count;
  }
  let ori = 0;
  for (let i = 0; i < 7; i++) {
    ori = ori * 3 + co[i];
  }
  return table[perm * N_ORI + ori];
}
