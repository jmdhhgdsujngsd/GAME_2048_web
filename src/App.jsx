import { useCallback, useEffect, useRef, useState } from 'react'
import {
  addRandomTile,
  canMove,
  hasWon,
  initialBoard,
  tryMove,
} from './game2048'
import './App.css'

const BEST_KEY = 'game2048-best'

function loadBest() {
  try {
    const v = localStorage.getItem(BEST_KEY)
    return v ? parseInt(v, 10) || 0 : 0
  } catch {
    return 0
  }
}

function saveBest(n) {
  try {
    localStorage.setItem(BEST_KEY, String(n))
  } catch {
    /* ignore */
  }
}

const TILE_COLORS = {
  0: { bg: 'transparent', color: 'transparent' },
  2: { bg: '#eee4da', color: '#776e65' },
  4: { bg: '#ede0c8', color: '#776e65' },
  8: { bg: '#f2b179', color: '#f9f6f2' },
  16: { bg: '#f59563', color: '#f9f6f2' },
  32: { bg: '#f67c5f', color: '#f9f6f2' },
  64: { bg: '#f65e3b', color: '#f9f6f2' },
  128: { bg: '#edcf72', color: '#f9f6f2' },
  256: { bg: '#edcc61', color: '#f9f6f2' },
  512: { bg: '#edc850', color: '#f9f6f2' },
  1024: { bg: '#edc53f', color: '#f9f6f2' },
  2048: { bg: '#edc22e', color: '#f9f6f2' },
}

function tileStyle(value) {
  if (value > 2048) {
    return { bg: '#3c3a32', color: '#f9f6f2' }
  }
  return TILE_COLORS[value] || TILE_COLORS[2048]
}

export default function App() {
  const [board, setBoard] = useState(() => initialBoard())
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(loadBest)
  const [wonDismissed, setWonDismissed] = useState(false)
  const touchRef = useRef(null)

  const gameOver = !canMove(board)
  const won = hasWon(board) && !wonDismissed
  const showLose = gameOver && (wonDismissed || !hasWon(board))

  const handleMove = useCallback((direction) => {
    setBoard((prev) => {
      const { board: next, moved, scoreGain } = tryMove(prev, direction)
      if (!moved) return prev
      const withTile = addRandomTile(next)
      setScore((s) => {
        const ns = s + scoreGain
        setBest((b) => {
          if (ns > b) {
            saveBest(ns)
            return ns
          }
          return b
        })
        return ns
      })
      return withTile
    })
  }, [])

  const newGame = useCallback(() => {
    setBoard(initialBoard())
    setScore(0)
    setWonDismissed(false)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        handleMove('up')
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        handleMove('down')
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handleMove('left')
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        handleMove('right')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleMove])

  const onTouchStart = (e) => {
    const t = e.changedTouches[0]
    touchRef.current = { x: t.clientX, y: t.clientY }
  }

  const onTouchEnd = (e) => {
    const start = touchRef.current
    if (!start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    const absX = Math.abs(dx)
    const absY = Math.abs(dy)
    if (absX < 24 && absY < 24) {
      touchRef.current = null
      return
    }
    if (absX > absY) {
      handleMove(dx > 0 ? 'right' : 'left')
    } else {
      handleMove(dy > 0 ? 'down' : 'up')
    }
    touchRef.current = null
  }

  return (
    <div className="game-page">
      <header className="game-header">
        <div className="title-block">
          <h1 className="game-title">2048</h1>
          <p className="game-sub">合并相同数字，直到出现 2048。方向键或滑动操作。</p>
        </div>
        <div className="scores">
          <div className="score-box">
            <span className="score-label">分数</span>
            <span className="score-value">{score}</span>
          </div>
          <div className="score-box">
            <span className="score-label">最高</span>
            <span className="score-value">{best}</span>
          </div>
        </div>
      </header>

      <div className="toolbar">
        <button type="button" className="btn-new" onClick={newGame}>
          新游戏
        </button>
      </div>

      <div
        className="board-wrap"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        role="application"
        aria-label="2048 棋盘，使用方向键移动"
      >
        <div className="board">
          {board.map((row, r) =>
            row.map((cell, c) => {
              const { bg, color } = tileStyle(cell)
              const fs =
                cell === 0
                  ? undefined
                  : cell >= 1000
                    ? '1.35rem'
                    : cell >= 100
                      ? '1.6rem'
                      : '2rem'
              return (
                <div
                  key={`${r}-${c}`}
                  className={cell ? 'cell tile' : 'cell'}
                  style={
                    cell
                      ? { background: bg, color, fontSize: fs }
                      : undefined
                  }
                >
                  {cell || ''}
                </div>
              )
            }),
          )}
        </div>

        {won && (
          <div className="overlay overlay-win">
            <p className="overlay-title">你赢了！</p>
            <button
              type="button"
              className="btn-overlay"
              onClick={() => setWonDismissed(true)}
            >
              继续游戏
            </button>
          </div>
        )}

        {showLose && (
          <div className="overlay overlay-lose">
            <p className="overlay-title">游戏结束</p>
            <button type="button" className="btn-overlay" onClick={newGame}>
              再试一次
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
