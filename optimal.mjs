// Optimal IDA* solver using phase1 distance as heuristic
import { BASIC, Cube } from './cube.mjs';
import { initTables, COORD, T, N_SLICE1, N_SLICE2, PARITY_MOVE, NEXT1, cornerParity } from './twophase.mjs';

export function optimalSolve(cube, maxLength = 20, nodeBudget = 100_000_000) {
  initTables();
  const flip0 = COORD.flip.get(cube);
  const twist0 = COORD.twist.get(cube);
  const frtobr0 = COORD.FRtoBR.get(cube);
  const parity0 = cornerParity(cube);
  const urftodlf0 = COORD.URFtoDLF.get(cube);
  const urtoul0 = COORD.URtoUL.get(cube);
  const ubtodf0 = COORD.UBtoDF.get(cube);

  const path = new Int8Array(64);
  let nodes = 0;
  let solution = null;
  let stop = false;

  function h(flip, twist, slice) {
    return Math.max(T.sliceFlip[N_SLICE1 * flip + slice], T.sliceTwist[N_SLICE1 * twist + slice]);
  }

  function search(depth, togo, flip, twist, frtobr, urftodlf, urtoul, ubtodf, parity, last) {
    if (++nodes > nodeBudget) { stop = true; return; }
    if (togo === 0) {
      if (flip === 0 && twist === 0 && frtobr === 0 && urftodlf === 0 && urtoul === 0 && ubtodf === 114 && parity === 0) {
        solution = Array.from(path.subarray(0, depth));
        stop = true;
      }
      return;
    }
    const slice = (frtobr / 24) | 0;
    if (h(flip, twist, slice) > togo) return;
    const next = NEXT1[last];
    for (let k = 0; k < next.length; k++) {
      const m = next[k];
      path[depth] = m;
      search(depth + 1, togo - 1,
        T.flip[flip * 18 + m], T.twist[twist * 18 + m],
        T.FRtoBR[frtobr * 18 + m],
        T.URFtoDLF[urftodlf * 18 + m],
        T.URtoUL[urtoul * 18 + m],
        T.UBtoDF[ubtodf * 18 + m],
        PARITY_MOVE[parity][m],
        (m / 3) | 0);
      if (stop) return;
    }
  }

  const slice0 = (frtobr0 / 24) | 0;
  const h0 = h(flip0, twist0, slice0);
  for (let d = h0; d <= maxLength && !stop; d++) {
    search(0, d, flip0, twist0, frtobr0, urftodlf0, urtoul0, ubtodf0, parity0, 6);
  }
  return { moves: solution, nodes };
}
