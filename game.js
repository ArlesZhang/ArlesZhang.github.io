(function () {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const scoreEl = document.getElementById('score');
  const highScoreEl = document.getElementById('highScore');
  const difficultySelect = document.getElementById('difficulty');
  const toggleBtn = document.getElementById('toggleBtn');
  const restartBtn = document.getElementById('restartBtn');
  const overlayEl = document.getElementById('overlay');

  const upBtn = document.getElementById('upBtn');
  const downBtn = document.getElementById('downBtn');
  const leftBtn = document.getElementById('leftBtn');
  const rightBtn = document.getElementById('rightBtn');

  const BOARD_CELLS = 20; // 20x20
  const CELL_SIZE = canvas.width / BOARD_CELLS; // 20px when width=400
  const INITIAL_LENGTH = 3;

  const SPEEDS_PER_SECOND = { slow: 6, normal: 10, fast: 14 };

  const BOARD_BG = '#f8fafc';
  const SNAKE_BODY = '#06b6d4';
  const SNAKE_HEAD = '#0891b2';
  const FOOD_COLOR = '#ef4444';
  const GRID_LINE = '#e2e8f0';

  let snakeSegments = [];
  let currentDirection = { x: 1, y: 0 };
  let nextDirection = { x: 1, y: 0 };
  let foodCell = null;

  let isRunning = false;
  let isGameOver = false;

  let score = 0;
  let highScore = parseInt(localStorage.getItem('snakeHighScore') || '0', 10);

  let stepMs = timePerStep();
  let lastTime = performance.now();
  let accumulator = 0;

  function timePerStep() {
    const key = difficultySelect.value;
    const stepsPerSecond = SPEEDS_PER_SECOND[key] || SPEEDS_PER_SECOND.normal;
    return Math.floor(1000 / stepsPerSecond);
  }

  function resetGame() {
    const startX = Math.floor(BOARD_CELLS / 2) - 1;
    const startY = Math.floor(BOARD_CELLS / 2);
    snakeSegments = [];
    for (let i = 0; i < INITIAL_LENGTH; i += 1) {
      snakeSegments.unshift({ x: startX - i, y: startY });
    }
    currentDirection = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    isGameOver = false;
    accumulator = 0;
    lastTime = performance.now();
    overlayEl.classList.add('hidden');
    placeFood();
    updateHud();
    drawBoard();
    drawFood();
    drawSnake();
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    highScoreEl.textContent = String(highScore);
  }

  function placeFood() {
    const occupied = new Set(snakeSegments.map((s) => `${s.x},${s.y}`));
    let fx = 0;
    let fy = 0;
    do {
      fx = Math.floor(Math.random() * BOARD_CELLS);
      fy = Math.floor(Math.random() * BOARD_CELLS);
    } while (occupied.has(`${fx},${fy}`));
    foodCell = { x: fx, y: fy };
  }

  function setDirection(dx, dy) {
    const isOpposite = (currentDirection.x + dx === 0) && (currentDirection.y + dy === 0);
    if (isOpposite) return;
    nextDirection = { x: dx, y: dy };
  }

  function handleKeydown(ev) {
    const key = ev.key;
    if (key === 'ArrowUp' || key === 'w' || key === 'W') { ev.preventDefault(); setDirection(0, -1); }
    else if (key === 'ArrowDown' || key === 's' || key === 'S') { ev.preventDefault(); setDirection(0, 1); }
    else if (key === 'ArrowLeft' || key === 'a' || key === 'A') { ev.preventDefault(); setDirection(-1, 0); }
    else if (key === 'ArrowRight' || key === 'd' || key === 'D') { ev.preventDefault(); setDirection(1, 0); }
    else if (key === ' ' || key === 'Enter') { ev.preventDefault(); toggleRun(); }
  }

  function gameLoop(now) {
    if (!isRunning) return;

    const delta = now - lastTime;
    lastTime = now;
    accumulator += delta;

    let guard = 0;
    while (accumulator >= stepMs && guard < 5) {
      step();
      accumulator -= stepMs;
      guard += 1;
    }

    draw();
    requestAnimationFrame(gameLoop);
  }

  function step() {
    if (isGameOver) return;

    currentDirection = nextDirection;

    const head = snakeSegments[0];
    const newHead = { x: head.x + currentDirection.x, y: head.y + currentDirection.y };

    // wall collision
    if (newHead.x < 0 || newHead.x >= BOARD_CELLS || newHead.y < 0 || newHead.y >= BOARD_CELLS) {
      return endGame();
    }

    // self collision
    for (let i = 0; i < snakeSegments.length; i += 1) {
      const seg = snakeSegments[i];
      if (seg.x === newHead.x && seg.y === newHead.y) {
        return endGame();
      }
    }

    snakeSegments.unshift(newHead);

    if (foodCell && newHead.x === foodCell.x && newHead.y === foodCell.y) {
      score += 1;
      if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', String(highScore));
      }
      placeFood();
    } else {
      snakeSegments.pop();
    }
  }

  function endGame() {
    isGameOver = true;
    isRunning = false;
    updateHud();
    overlayEl.textContent = `Game Over — Score: ${score}`;
    overlayEl.classList.remove('hidden');
    toggleBtn.textContent = 'Start';
  }

  function draw() {
    drawBoard();
    drawFood();
    drawSnake();
    updateHud();
  }

  function drawBoard() {
    ctx.fillStyle = BOARD_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // subtle grid
    ctx.strokeStyle = GRID_LINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < BOARD_CELLS; i += 1) {
      const p = Math.floor(i * CELL_SIZE) + 0.5;
      ctx.moveTo(p, 0); ctx.lineTo(p, canvas.height);
      ctx.moveTo(0, p); ctx.lineTo(canvas.width, p);
    }
    ctx.stroke();
  }

  function drawSnake() {
    // draw body
    ctx.fillStyle = SNAKE_BODY;
    for (let i = snakeSegments.length - 1; i >= 1; i -= 1) {
      const seg = snakeSegments[i];
      drawCell(seg.x, seg.y, ctx.fillStyle);
    }
    // draw head on top
    const head = snakeSegments[0];
    ctx.fillStyle = SNAKE_HEAD;
    drawCell(head.x, head.y, ctx.fillStyle);
  }

  function drawFood() {
    if (!foodCell) return;
    const cx = foodCell.x * CELL_SIZE + CELL_SIZE / 2;
    const cy = foodCell.y * CELL_SIZE + CELL_SIZE / 2;
    const r = (CELL_SIZE * 0.6) / 2;
    ctx.fillStyle = FOOD_COLOR;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCell(gridX, gridY, color) {
    const px = Math.floor(gridX * CELL_SIZE) + 1;
    const py = Math.floor(gridY * CELL_SIZE) + 1;
    const size = Math.floor(CELL_SIZE) - 2;
    ctx.fillStyle = color;
    ctx.fillRect(px, py, size, size);
  }

  function startRun() {
    if (isRunning) return;
    if (isGameOver) resetGame();
    isRunning = true;
    overlayEl.classList.add('hidden');
    toggleBtn.textContent = 'Pause';
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
  }

  function pauseRun() {
    if (!isRunning) return;
    isRunning = false;
    toggleBtn.textContent = 'Start';
  }

  function toggleRun() {
    if (isRunning) pauseRun(); else startRun();
  }

  function restart() {
    resetGame();
    startRun();
  }

  // Wire events
  document.addEventListener('keydown', handleKeydown, { passive: false });

  upBtn.addEventListener('click', () => setDirection(0, -1));
  downBtn.addEventListener('click', () => setDirection(0, 1));
  leftBtn.addEventListener('click', () => setDirection(-1, 0));
  rightBtn.addEventListener('click', () => setDirection(1, 0));

  toggleBtn.addEventListener('click', toggleRun);
  restartBtn.addEventListener('click', restart);

  difficultySelect.addEventListener('change', () => {
    stepMs = timePerStep();
  });

  // Initial
  resetGame();
  draw();
})();
