export const GRID_SIZE = 15;
export const TICK_MS = 140;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function randomInt(max, rng = Math.random) {
  return Math.floor(rng() * max);
}

function pointsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function isOppositeDirection(current, next) {
  return current.x + next.x === 0 && current.y + next.y === 0;
}

export function createInitialState(size = GRID_SIZE, rng = Math.random) {
  const center = Math.floor(size / 2);
  const snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center },
  ];

  return {
    size,
    snake,
    direction: DIRECTIONS.right,
    food: placeFood(snake, size, rng),
    score: 0,
    status: "idle",
  };
}

export function placeFood(snake, size, rng = Math.random) {
  const occupied = new Set(snake.map(({ x, y }) => `${x},${y}`));
  const available = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return null;
  }

  return available[randomInt(available.length, rng)];
}

export function advanceGame(state, requestedDirection, rng = Math.random) {
  if (state.status !== "running") {
    return state;
  }

  const nextDirection =
    requestedDirection && !isOppositeDirection(state.direction, requestedDirection)
      ? requestedDirection
      : state.direction;

  const head = state.snake[0];
  const nextHead = {
    x: head.x + nextDirection.x,
    y: head.y + nextDirection.y,
  };

  const outOfBounds =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= state.size ||
    nextHead.y >= state.size;

  if (outOfBounds) {
    return { ...state, direction: nextDirection, status: "gameover" };
  }

  const grows = state.food && pointsEqual(nextHead, state.food);
  const nextSnake = [nextHead, ...state.snake];

  if (!grows) {
    nextSnake.pop();
  }

  const hitsSelf = nextSnake.slice(1).some((segment) => pointsEqual(segment, nextHead));
  if (hitsSelf) {
    return {
      ...state,
      direction: nextDirection,
      snake: nextSnake,
      status: "gameover",
    };
  }

  return {
    ...state,
    direction: nextDirection,
    snake: nextSnake,
    food: grows ? placeFood(nextSnake, state.size, rng) : state.food,
    score: grows ? state.score + 1 : state.score,
  };
}

export function directionFromInput(input) {
  switch (input) {
    case "ArrowUp":
    case "w":
    case "W":
    case "up":
      return DIRECTIONS.up;
    case "ArrowDown":
    case "s":
    case "S":
    case "down":
      return DIRECTIONS.down;
    case "ArrowLeft":
    case "a":
    case "A":
    case "left":
      return DIRECTIONS.left;
    case "ArrowRight":
    case "d":
    case "D":
    case "right":
      return DIRECTIONS.right;
    default:
      return null;
  }
}
