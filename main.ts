// Rubik's cube solver entry for rubiks-cube-solver-01 (run 20261206).
//
// Strategy: Herbert Kociemba's two-phase algorithm (coordinates, move tables and search from the kit's
// cube.mjs / twophase.mjs, themselves a port of cubejs 1.3.2, MIT — see LICENSE and NOTICE), driven harder
// than the house baseline in three ways:
//   1. the baseline stops at its FIRST solution of at most 22 moves; this driver keeps searching for shorter
//      ones under a fixed node budget (never the clock, so two runs answer byte for byte the same);
//   2. every cube is also solved from its inverse, and the shorter of the two solutions wins;
//   3. phase 1 prunes with an extra twist x flip table (4,478,976 entries) on top of the baseline's two
//      slice tables, so the same budget reaches further.
// A first-solution pass at 22 moves banks an answer for every cube before any improving search runs, so no
// instance is ever left unanswered.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Per-view search budget in nodes, per cube. Fixed numbers only: the run is deterministic. */
const NODES_PER_VIEW = 15_000_000;

/** The inverse of a cubie cube: the state the inverse move sequence reaches from solved. */
function invertCube(c: Cube): Cube {
  const inv = new Cube();
  const invCp = new Array(8);
  const invEp = new Array(12);
  for (let i = 0; i < 8; i++) invCp[c.cp[i]] = i;
  for (let i = 0; i < 12; i++) invEp[c.ep[i]] = i;
  inv.cp = invCp;
  inv.ep = invEp;
  for (let i = 0; i < 12; i++) inv.eo[i] = c.eo[invEp[i]];
  for (let i = 0; i < 8; i++) inv.co[i] = (3 - c.co[invCp[i]]) % 3;
  return inv;
}

/** The move sequence that undoes `moves`: reversed order, each quarter turn flipped, half turns kept. */
function invertMoves(moves: number[]): number[] {
  const invPow = [2, 1, 0];
  return moves.slice().reverse().map((m) => ((m / 3) | 0) * 3 + invPow[m % 3]);
}

/** Solve one cube: bank a first solution of at most 22 moves, then improve it
 *  under the node budget, also from the inverse cube, and keep the shortest. */
function solveCube(cube: Cube): number[] | null {
  let best: number[] | null = solve(cube, { maxLength: 22, first: true }).moves;
  const improve = (cand: number[] | null) => {
    if (cand !== null && (best === null || cand.length < best.length)) best = cand;
  };
  improve(solve(cube, { maxLength: 21, nodes: NODES_PER_VIEW }).moves);
  const invSol = solve(invertCube(cube), { maxLength: 21, nodes: NODES_PER_VIEW }).moves;
  if (invSol !== null) improve(invertMoves(invSol));
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const best = solveCube(cube);
  if (best === null) throw new Error(`${id}: no solution found`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
