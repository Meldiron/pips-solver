# Pips - NYT Domino Puzzle Game

## Overview

Pips is a logic puzzle by The New York Times Games (released August 18, 2025). Players place domino tiles onto a color-coded grid so that every colored region satisfies its mathematical condition.

## Board

- The board is a rectangular grid divided into **colored regions**.
- Each region is a group of adjacent cells sharing the same color.
- Each region has a **condition** displayed in its bottom-right corner.
- Grid size varies by difficulty:
  - **Easy** - smaller grid (e.g. 3x3), fewer dominoes, simpler constraints.
  - **Medium** - larger grid, more dominoes and regions.
  - **Hard** - largest grid, most complex constraints and layouts.

## Domino Pieces

- Standard dominoes: each tile has two halves, each half showing **0 to 6 pips** (dots).
- Each puzzle provides a specific set of dominoes that must ALL be placed on the board.
- A domino occupies exactly **two adjacent cells** (horizontally or vertically).
- Dominoes **cannot overlap**.
- A single domino **can span two different colored regions** -- each half independently contributes to its respective region's condition.

## Constraint Types

Each colored region has exactly one condition. The constraint applies to all domino halves that fall within that region.

| Symbol | Name | Rule |
|--------|------|------|
| **N** (a number) | Sum | The pips in this region must add up to exactly **N**. |
| **=** | Equal | All domino halves in this region must show the **same** number of pips. |
| **≠** | Not Equal | All domino halves in this region must show **different** numbers of pips. |
| **< N** | Less Than | The total pips in this region must be **less than N**. |
| **> N** | Greater Than | The total pips in this region must be **greater than N**. |

### Examples

- A purple region marked **6** -- the pips on all domino halves in the purple zone must sum to exactly 6.
- A green region marked **=** -- if three domino halves fall in this region, they must all show the same value (e.g. all 2s).
- A red region marked **< 5** -- the pips in the red zone must total less than 5.

## Goal

The puzzle is solved when:

1. **Every cell** on the grid is covered by a domino half.
2. **Every domino** from the provided set has been placed.
3. **Every region's condition** is satisfied.

## Key Differences from Traditional Dominoes

- Adjacent domino halves do **not** need to have matching pip counts -- there is no matching-ends rule.
- The only rules that matter are the **region constraints**.

## Sources

- [righto.com - Solving NYT Pips with a constraint solver](http://www.righto.com/2025/10/solve-nyt-pips-with-constraints.html)
- [Tom's Guide - How to play Pips](https://www.tomsguide.com/gaming/nyts-new-game-pips-is-already-addictive-heres-how-to-play)
- [Beebom - How to Play NYT Pips](https://beebom.com/puzzle/how-to-play-nyt-pips/)
- [Word Tips - NYT Pips Solver](https://word.tips/nyt-pips-todays-hints-answers/)
