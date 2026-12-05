[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/ardikusuma25/mf-rubiks-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/ardikusuma25/mf-rubiks-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

# Rubik's Cube solver

An entry for the make.fun contest *rubiks-cube-solver-01-run-20261206*.

The program reads a set of ten scrambled 3x3x3 cubes (`/input/<id>/cube.txt`, Kociemba's
54-letter facelet order) and writes a solving move string for each one
(`/output/<id>/solution.txt`). Shorter solutions score more: a solved cube earns
200 + 800 x (par / moves)^2 points, where par is the scramble's length less two.

## How it works

Herbert Kociemba's two-phase algorithm, on the coordinates, move tables and search of
`twophase.mjs` / `cube.mjs` (a port of cubejs 1.3.2, MIT — see LICENSE and NOTICE), with
three changes in the driver (`main.ts`):

1. The house baseline stops at its first solution of at most 22 moves. This driver keeps
   searching for shorter solutions under a fixed node budget. The budget counts search
   nodes, never the clock, so two runs of the program answer byte for byte the same.
2. Every cube is also solved from its inverse, and the shorter of the two solutions wins.
3. Phase 1 prunes with an extra twist x flip table (4,478,976 entries) on top of the usual
   two slice tables, so the same budget reaches further.

A first-solution pass at 22 moves banks an answer for every cube before any improving
search runs, so no instance is ever left unanswered.

## Measured on the kit's practice set

Scored with the kit's own scorer on the ten practice cubes:

| entry | score (of 1,000,000) |
| --- | --- |
| house baseline (two-phase 1.0.0, first solution) | 585,405 |
| this entry | 702,992 |

Average solution length 19.1 moves against the baseline's 21.7. A full run of the ten
cubes takes about 22 seconds on a shared virtual machine, inside the 60-second wall.

## Running it

```
node main.ts        # Node 22, reads /input, writes /output
```

The directories can be overridden with `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR`.
Nothing is installed and nothing is read from the network; everything the program runs
is in this repository.
