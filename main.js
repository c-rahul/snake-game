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

function drawCell(x, y, fill) {
  context.fillStyle = fill;
  context.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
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
    drawCell(state.food.x, state.food.y, "#cb4b3f");
  }

  state.snake.forEach((segment, index) => {
    drawCell(segment.x, segment.y, index === 0 ? "#244c2a" : "#356d3c");
  });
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
