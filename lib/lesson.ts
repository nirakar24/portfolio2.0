// ChessSaga's rules for matching a student's move to a branch (src/lib/checkpoint.js), with a practice position.
type Branch = { moves: string[]; category: 'correct' | 'alternative' | 'mistake'; label: string; from: number; to: number }
export const MAX_TRIES = 5

export const lesson = {
  pause: 250,
  resume: 390,
  length: 600,
  hint: 'Look at the back rank.',
  branches: [
    { moves: ['Rd8'], category: 'correct', label: 'Checkmate. The pawns block their own king.', from: 255, to: 300 },
    { moves: ['h3', 'h4', 'g3', 'g4', 'f3', 'f4'], category: 'alternative', label: 'A sensible escape square for your king, but there’s a checkmate here.', from: 300, to: 345 },
    { moves: [], category: 'mistake', label: 'That lets Black off. The winning move was Rd8, checkmate.', from: 345, to: 390 },
  ] as Branch[],
}

/** The position: square to piece. White to move. */
export const board: Record<string, string> = { g8: '♚', f7: '♟', g7: '♟', h7: '♟', a2: '♜', f2: '♙', g2: '♙', h2: '♙', d1: '♖', g1: '♔' }
/** Every legal move, listed by chess.js. */
export const legal: Record<string, string> = {
  f2f3: 'f3', f2f4: 'f4', g2g3: 'g3', g2g4: 'g4', h2h3: 'h3', h2h4: 'h4', g1h1: 'Kh1', g1f1: 'Kf1',
  d1d2: 'Rd2', d1d3: 'Rd3', d1d4: 'Rd4', d1d5: 'Rd5', d1d6: 'Rd6', d1d7: 'Rd7', d1d8: 'Rd8#', d1e1: 'Re1', d1f1: 'Rf1', d1c1: 'Rc1', d1b1: 'Rb1', d1a1: 'Ra1',
}

const plain = (san: string) => san.replace(/[+#!?\s]/g, '')

/** An exact match wins, then the branch with no moves catches the rest. A mistake is retried until the last try. */
export function resolve(san: string, used: number): { branch: Branch } | { left: number } {
  const branch = lesson.branches.find(b => b.moves.includes(plain(san))) ?? lesson.branches.find(b => !b.moves.length)!
  const left = MAX_TRIES - used - 1
  return branch.category === 'mistake' && left > 0 ? { left } : { branch }
}
