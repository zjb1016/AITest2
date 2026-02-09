const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const linesEl = document.getElementById('lines');
const statusEl = document.getElementById('status');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');

const COLS = 10;
const ROWS = 20;
const BLOCK = canvas.width / COLS;

const COLORS = {
  I: '#38bdf8',
  J: '#3b82f6',
  L: '#f97316',
  O: '#facc15',
  S: '#22c55e',
  T: '#a855f7',
  Z: '#ef4444'
};

const SHAPES = {
  I: [[1, 1, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]],
  L: [[0, 0, 1], [1, 1, 1]],
  O: [[1, 1], [1, 1]],
  S: [[0, 1, 1], [1, 1, 0]],
  T: [[0, 1, 0], [1, 1, 1]],
  Z: [[1, 1, 0], [0, 1, 1]]
};

const LINE_SCORES = [0, 100, 300, 500, 800];

let board;
let current;
let score;
let lines;
let level;
let dropInterval;
let dropCounter;
let lastTime;
let running = false;
let paused = false;
let raf = null;

function emptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function createPiece() {
  const keys = Object.keys(SHAPES);
  const type = keys[Math.floor(Math.random() * keys.length)];
  const shape = SHAPES[type].map((row) => [...row]);
  return {
    type,
    color: COLORS[type],
    shape,
    x: Math.floor((COLS - shape[0].length) / 2),
    y: 0
  };
}

function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
  ctx.strokeStyle = '#0b1220';
  ctx.lineWidth = 2;
  ctx.strokeRect(x * BLOCK, y * BLOCK, BLOCK, BLOCK);
}

function draw() {
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  board.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell) {
        drawCell(x, y, cell);
      }
    });
  });

  if (!current) return;

  current.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        drawCell(current.x + x, current.y + y, current.color);
      }
    });
  });
}

function collides(piece, offsetX = 0, offsetY = 0) {
  return piece.shape.some((row, y) =>
    row.some((value, x) => {
      if (!value) return false;
      const nextX = piece.x + x + offsetX;
      const nextY = piece.y + y + offsetY;
      return (
        nextX < 0 ||
        nextX >= COLS ||
        nextY >= ROWS ||
        (nextY >= 0 && board[nextY][nextX])
      );
    })
  );
}

function merge(piece) {
  piece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        const py = piece.y + y;
        if (py >= 0) {
          board[py][piece.x + x] = piece.color;
        }
      }
    });
  });
}

function rotate(shape) {
  return shape[0].map((_, i) => shape.map((row) => row[i]).reverse());
}

function clearLines() {
  let cleared = 0;

  for (let y = ROWS - 1; y >= 0; y--) {
    if (board[y].every(Boolean)) {
      board.splice(y, 1);
      board.unshift(Array(COLS).fill(0));
      cleared++;
      y++;
    }
  }

  if (cleared > 0) {
    lines += cleared;
    score += LINE_SCORES[cleared] * level;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(120, 900 - (level - 1) * 80);
    updateStats();
  }
}

function updateStats() {
  scoreEl.textContent = score;
  linesEl.textContent = lines;
  levelEl.textContent = level;
}

function spawnPiece() {
  current = createPiece();
  if (collides(current)) {
    gameOver();
  }
}

function drop() {
  if (!current) return;

  if (!collides(current, 0, 1)) {
    current.y += 1;
  } else {
    merge(current);
    clearLines();
    spawnPiece();
  }
  dropCounter = 0;
}

function hardDrop() {
  while (!collides(current, 0, 1)) {
    current.y += 1;
  }
  drop();
}

function move(dir) {
  if (!collides(current, dir, 0)) {
    current.x += dir;
  }
}

function tryRotate() {
  const rotated = rotate(current.shape);
  const oldShape = current.shape;
  current.shape = rotated;

  if (collides(current)) {
    if (!collides(current, -1, 0)) {
      current.x -= 1;
    } else if (!collides(current, 1, 0)) {
      current.x += 1;
    } else {
      current.shape = oldShape;
    }
  }
}

function setStatus(text) {
  statusEl.textContent = text;
}

function gameOver() {
  running = false;
  paused = false;
  setStatus(`游戏结束！最终分数：${score}`);
  if (raf) cancelAnimationFrame(raf);
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  setStatus(paused ? '已暂停，按 P 或点击按钮继续。' : '游戏进行中，加油！');
  if (!paused) {
    lastTime = performance.now();
    raf = requestAnimationFrame(update);
  }
}

function update(time = 0) {
  if (!running || paused) return;

  const delta = time - lastTime;
  lastTime = time;
  dropCounter += delta;

  if (dropCounter >= dropInterval) {
    drop();
  }

  draw();
  raf = requestAnimationFrame(update);
}

function startGame() {
  board = emptyBoard();
  score = 0;
  lines = 0;
  level = 1;
  dropInterval = 900;
  dropCounter = 0;
  running = true;
  paused = false;
  updateStats();
  spawnPiece();
  draw();
  setStatus('游戏进行中，加油！');
  lastTime = performance.now();
  if (raf) cancelAnimationFrame(raf);
  raf = requestAnimationFrame(update);
}

window.addEventListener('keydown', (event) => {
  if (!running) return;

  if (event.key.toLowerCase() === 'p') {
    togglePause();
    return;
  }

  if (paused) return;

  switch (event.key) {
    case 'ArrowLeft':
      move(-1);
      break;
    case 'ArrowRight':
      move(1);
      break;
    case 'ArrowDown':
      drop();
      break;
    case 'ArrowUp':
      tryRotate();
      break;
    case ' ':
      hardDrop();
      break;
    default:
      return;
  }

  event.preventDefault();
  draw();
});

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);

draw();
