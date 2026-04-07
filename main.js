import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  advanceGame,
  directionFromInput,
} from "./gameLogic.js";

const canvas = document.querySelector("#game-board");
const context = canvas.getContext("2d");
const scoreElement = document.querySelector("#score");
const statusElement = document.querySelector("#status");
const startButton = document.querySelector("#start-button");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const controlButtons = document.querySelectorAll("[data-direction]");

const cellSize = canvas.width / GRID_SIZE;
const segmentInset = cellSize * 0.08;
let state = createInitialState();
let nextDirection = null;
let timerId = null;

function syncStatus() {
  scoreElement.textContent = String(state.score);

  if (state.status === "idle") {
    statusElement.textContent = "Press Start to play.";
  } else if (state.status === "running") {
    statusElement.textContent = "Use arrow keys or WASD to steer.";
  } else if (state.status === "paused") {
    statusElement.textContent = "Paused. Press Start to continue.";
  } else if (state.food === null) {
    statusElement.textContent = "You win. The board is full.";
  } else {
    statusElement.textContent = "Game over. Press Restart to try again.";
  }
}

function drawRoundedRect(x, y, width, height, radius, fill) {
  context.fillStyle = fill;
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fill();
}

function drawFood(x, y) {
  const centerX = x * cellSize + cellSize / 2;
  const centerY = y * cellSize + cellSize / 2;
  const radius = cellSize * 0.28;

  context.fillStyle = "#cb4b3f";
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.fill();
}

function drawSnake() {
  const radius = cellSize * 0.24;

  for (let index = state.snake.length - 1; index >= 0; index -= 1) {
    const segment = state.snake[index];
    const isHead = index === 0;
    const isTail = index === state.snake.length - 1;
    const x = segment.x * cellSize + segmentInset;
    const y = segment.y * cellSize + segmentInset;
    const size = cellSize - segmentInset * 2;
    const fill = isHead ? "#244c2a" : "#3f7140";

    drawRoundedRect(x, y, size, size, radius, fill);

    if (!isHead && !isTail) {
      context.fillStyle = "#4f8650";
      context.beginPath();
      context.arc(
        segment.x * cellSize + cellSize / 2,
        segment.y * cellSize + cellSize / 2,
        cellSize * 0.14,
        0,
        Math.PI * 2
      );
      context.fill();
    }
  }

  const head = state.snake[0];
  const headX = head.x * cellSize;
  const headY = head.y * cellSize;
  const eyeOffset = cellSize * 0.24;
  const eyeRadius = cellSize * 0.06;

  let eyes = [
    [headX + cellSize * 0.68, headY + cellSize * 0.32],
    [headX + cellSize * 0.68, headY + cellSize * 0.68],
  ];

  if (state.direction.x === -1) {
    eyes = [
      [headX + cellSize * 0.32, headY + cellSize * 0.32],
      [headX + cellSize * 0.32, headY + cellSize * 0.68],
    ];
  } else if (state.direction.y === -1) {
    eyes = [
      [headX + cellSize * 0.32, headY + cellSize * 0.32],
      [headX + cellSize * 0.68, headY + cellSize * 0.32],
    ];
  } else if (state.direction.y === 1) {
    eyes = [
      [headX + cellSize * 0.32, headY + cellSize * 0.68],
      [headX + cellSize * 0.68, headY + cellSize * 0.68],
    ];
  }

  context.fillStyle = "#f7f1df";
  eyes.forEach(([eyeX, eyeY]) => {
    context.beginPath();
    context.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2);
    context.fill();
  });

  context.strokeStyle = "#1c2318";
  context.lineWidth = 2;
  context.beginPath();
  if (state.direction.x === 1) {
    context.moveTo(headX + cellSize * 0.82, headY + cellSize * 0.5);
    context.lineTo(headX + cellSize * 0.95, headY + cellSize * 0.5);
  } else if (state.direction.x === -1) {
    context.moveTo(headX + cellSize * 0.18, headY + cellSize * 0.5);
    context.lineTo(headX + cellSize * 0.05, headY + cellSize * 0.5);
  } else if (state.direction.y === -1) {
    context.moveTo(headX + cellSize * 0.5, headY + cellSize * 0.18);
    context.lineTo(headX + cellSize * 0.5, headY + cellSize * 0.05);
  } else {
    context.moveTo(headX + cellSize * 0.5, headY + cellSize * 0.82);
    context.lineTo(headX + cellSize * 0.5, headY + cellSize * 0.95);
  }
  context.stroke();
}

function drawBoard() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#fffdf8";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = "#e9e0d1";
  context.lineWidth = 1;

  for (let line = 0; line <= GRID_SIZE; line += 1) {
    const offset = line * cellSize;
    context.beginPath();
    context.moveTo(offset, 0);
    context.lineTo(offset, canvas.height);
    context.stroke();

    context.beginPath();
    context.moveTo(0, offset);
    context.lineTo(canvas.width, offset);
    context.stroke();
  }

  if (state.food) {
    drawFood(state.food.x, state.food.y);
  }

  drawSnake();
}

function render() {
  syncStatus();
  drawBoard();
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function tick() {
  state = advanceGame(state, nextDirection);
  nextDirection = null;

  if (state.food === null) {
    state = { ...state, status: "gameover" };
  }

  if (state.status === "gameover") {
    stopTimer();
  }

  render();
}

function startGame() {
  if (state.status === "gameover") {
    return;
  }

  state = {
    ...state,
    status: "running",
  };

  if (timerId === null) {
    timerId = window.setInterval(tick, TICK_MS);
  }

  render();
}

function pauseGame() {
  if (state.status !== "running") {
    return;
  }

  state = { ...state, status: "paused" };
  stopTimer();
  render();
}

function restartGame() {
  stopTimer();
  state = createInitialState();
  nextDirection = null;
  render();
}

function queueDirection(input) {
  const direction = directionFromInput(input);
  if (!direction || nextDirection) {
    return;
  }

  nextDirection = direction;

  if (state.status === "idle" || state.status === "paused") {
    startGame();
  }
}

window.addEventListener("keydown", (event) => {
  if (event.key === " ") {
    event.preventDefault();
    if (state.status === "running") {
      pauseGame();
    } else if (state.status === "paused" || state.status === "idle") {
      startGame();
    }
    return;
  }

  if (state.status === "gameover") {
    return;
  }

  const direction = directionFromInput(event.key);
  if (direction) {
    event.preventDefault();
    queueDirection(event.key);
  }
});

startButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", pauseGame);
restartButton.addEventListener("click", restartGame);

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (state.status === "gameover") {
      return;
    }

    queueDirection(button.dataset.direction);
  });
});

render();
