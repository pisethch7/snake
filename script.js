const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const startBtn = document.getElementById('startBtn');

const gridSize = 20;
const tileSize = canvas.width / gridSize;

let snake;
let direction;
let nextDirection;
let food;
let score;
let bestScore;
let gameInterval;
let isPlaying;

const loadBestScore = () => {
  const saved = Number(localStorage.getItem('snake-best-score') || 0);
  bestScore = Number.isFinite(saved) ? saved : 0;
  bestEl.textContent = bestScore;
};

const updateScore = () => {
  scoreEl.textContent = score;
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('snake-best-score', String(bestScore));
    bestEl.textContent = bestScore;
  }
};

const randomCell = () => ({
  x: Math.floor(Math.random() * gridSize),
  y: Math.floor(Math.random() * gridSize),
});

const placeFood = () => {
  let newFood;
  do {
    newFood = randomCell();
  } while (snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y));

  food = newFood;
};

const setDirection = (newDir) => {
  const isOpposite = newDir.x === -direction.x && newDir.y === -direction.y;
  if (!isOpposite) {
    nextDirection = newDir;
  }
};

const resetGame = () => {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  updateScore();
  placeFood();
  render();
};

const endGame = () => {
  isPlaying = false;
  clearInterval(gameInterval);
  overlayTitle.textContent = 'Game Over';
  overlayText.textContent = `Your score: ${score}`;
  overlay.classList.remove('hidden');
  startBtn.textContent = 'Play Again';
};

const step = () => {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  const hitsWall =
    head.x < 0 ||
    head.y < 0 ||
    head.x >= gridSize ||
    head.y >= gridSize;

  const hitsSelf = snake.some((segment) => segment.x === head.x && segment.y === head.y);

  if (hitsWall || hitsSelf) {
    endGame();
    return;
  }

  snake.unshift(head);

  const ateFood = head.x === food.x && head.y === food.y;
  if (ateFood) {
    score += 1;
    updateScore();
    placeFood();
  } else {
    snake.pop();
  }

  render();
};

const drawGrid = () => {
  ctx.fillStyle = '#0d2235';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let x = 0; x < gridSize; x += 1) {
    for (let y = 0; y < gridSize; y += 1) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
    }
  }
};

const drawFood = () => {
  ctx.fillStyle = '#ffca3a';
  ctx.beginPath();
  ctx.arc(
    food.x * tileSize + tileSize / 2,
    food.y * tileSize + tileSize / 2,
    tileSize / 2.5,
    0,
    Math.PI * 2
  );
  ctx.fill();
};

const drawSnake = () => {
  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? '#7ef9c6' : '#3ecf8e';
    ctx.fillRect(
      segment.x * tileSize + 1,
      segment.y * tileSize + 1,
      tileSize - 2,
      tileSize - 2
    );
  });
};

const render = () => {
  drawGrid();
  drawFood();
  drawSnake();
};

const startGame = () => {
  resetGame();
  isPlaying = true;
  clearInterval(gameInterval);
  gameInterval = setInterval(step, 120);
  overlay.classList.add('hidden');
  startBtn.textContent = 'Restart';
};

window.addEventListener('keydown', (event) => {
  if (!isPlaying && event.key !== ' ') {
    const validStartKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'];
    if (validStartKeys.includes(event.key)) {
      startGame();
    }
    return;
  }

  const key = event.key.toLowerCase();

  if (key === 'arrowup' || key === 'w') {
    setDirection({ x: 0, y: -1 });
  } else if (key === 'arrowdown' || key === 's') {
    setDirection({ x: 0, y: 1 });
  } else if (key === 'arrowleft' || key === 'a') {
    setDirection({ x: -1, y: 0 });
  } else if (key === 'arrowright' || key === 'd') {
    setDirection({ x: 1, y: 0 });
  } else if (key === ' ') {
    if (isPlaying) {
      clearInterval(gameInterval);
      isPlaying = false;
      overlayTitle.textContent = 'Paused';
      overlayText.textContent = 'Press space to continue';
      overlay.classList.remove('hidden');
    } else {
      if (overlay.classList.contains('hidden')) {
        return;
      }
      overlay.classList.add('hidden');
      isPlaying = true;
      gameInterval = setInterval(step, 120);
    }
  }
});

startBtn.addEventListener('click', startGame);

loadBestScore();
resetGame();
overlayTitle.textContent = 'Snake Game';
overlayText.textContent = 'Press Start to play';
startBtn.textContent = 'Start Game';
