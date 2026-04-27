const SIZE = 4

export function emptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0))
}

function slideRow(row) {
  const filtered = row.filter((x) => x !== 0)
  const merged = []
  let scoreGain = 0
  for (let i = 0; i < filtered.length; i++) {
    if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
      const v = filtered[i] * 2
      merged.push(v)
      scoreGain += v
      i++
    } else {
      merged.push(filtered[i])
    }
  }
  while (merged.length < SIZE) merged.push(0)
  return { row: merged, scoreGain }
}

function transpose(board) {
  return board[0].map((_, c) => board.map((row) => row[c]))
}

function moveLeftInternal(board) {
  let totalGain = 0
  const next = board.map((row) => {
    const { row: r, scoreGain } = slideRow(row)
    totalGain += scoreGain
    return r
  })
  return { board: next, scoreGain: totalGain }
}

export function moveLeft(board) {
  return moveLeftInternal(board)
}

function moveRight(board) {
  const reversed = board.map((row) => [...row].reverse())
  const { board: moved, scoreGain } = moveLeftInternal(reversed)
  return { board: moved.map((row) => [...row].reverse()), scoreGain }
}

function moveUp(board) {
  const t = transpose(board)
  const { board: moved, scoreGain } = moveLeftInternal(t)
  return { board: transpose(moved), scoreGain }
}

function moveDown(board) {
  const t = transpose(board)
  const { board: moved, scoreGain } = moveRight(t)
  return { board: transpose(moved), scoreGain }
}

export function boardsEqual(a, b) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (a[r][c] !== b[r][c]) return false
    }
  }
  return true
}

export function tryMove(board, direction) {
  let result
  switch (direction) {
    case 'up':
      result = moveUp(board)
      break
    case 'down':
      result = moveDown(board)
      break
    case 'left':
      result = moveLeft(board)
      break
    case 'right':
      result = moveRight(board)
      break
    default:
      return { board, moved: false, scoreGain: 0 }
  }
  const moved = !boardsEqual(board, result.board)
  return { board: result.board, moved, scoreGain: result.scoreGain }
}

export function addRandomTile(board) {
  const empty = []
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) empty.push([r, c])
    }
  }
  if (empty.length === 0) return board
  const idx = Math.floor(Math.random() * empty.length)
  const [r, c] = empty[idx]
  const next = board.map((row) => [...row])
  next[r][c] = Math.random() < 0.9 ? 2 : 4
  return next
}

export function initialBoard() {
  let b = emptyBoard()
  b = addRandomTile(b)
  b = addRandomTile(b)
  return b
}

export function hasWon(board) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 2048) return true
    }
  }
  return false
}

export function canMove(board) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) return true
      if (c < SIZE - 1 && board[r][c] === board[r][c + 1]) return true
      if (r < SIZE - 1 && board[r][c] === board[r + 1][c]) return true
    }
  }
  return false
}
