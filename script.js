const gameArea = document.getElementById('gameArea');
const player = document.getElementById('player');
const scoreEl = document.getElementById('score');
const gameOverEl = document.getElementById('gameOver');
const restartBtn = document.getElementById('restart');

const gameWidth = gameArea.clientWidth;
let gameHeight = gameArea.clientHeight;
let playerX = (gameWidth - 72) / 2;
const playerWidth = 72;
let playerSpeed = 8;
let score = 0;
let isRunning = true;
let stars = [];
let frameId;
const keys = {
  ArrowLeft: false,
  ArrowRight: false,
};
let touchX = null;

function setPlayerPosition() {
  player.style.left = `${playerX}px`;
}

function updatePlayer() {
  if (keys.ArrowLeft) {
    playerX = Math.max(0, playerX - playerSpeed);
  }
  if (keys.ArrowRight) {
    playerX = Math.min(gameWidth - playerWidth, playerX + playerSpeed);
  }
  if (touchX !== null) {
    playerX = Math.max(0, Math.min(gameWidth - playerWidth, touchX - playerWidth / 2));
  }
  setPlayerPosition();
}

function createStar() {
  const star = document.createElement('div');
  star.className = 'star';
  const x = Math.random() * (gameWidth - 20);
  star.style.left = `${x}px`;
  star.style.top = '-24px';
  gameArea.appendChild(star);
  stars.push({ el: star, y: -24, speed: 2 + Math.random() * 2 + score/5 });
}

function updateStars() {
  stars = stars.filter(star => {
    star.y += star.speed;
    star.el.style.top = `${star.y}px`;
    if (star.y > gameHeight) {
      star.el.remove();
      return false;
    }
    const starRect = star.el.getBoundingClientRect();
    const playerRect = player.getBoundingClientRect();
    if (
      starRect.bottom >= playerRect.top &&
      starRect.top <= playerRect.bottom &&
      starRect.left <= playerRect.right &&
      starRect.right >= playerRect.left
    ) {
      score += 10;
      scoreEl.textContent = score;
      playerSpeed += 1;

      star.el.remove();
      return false;
    }
    return true;
  });
}

function checkGameOver() {
  if (score >= 200) {
    endGame('おめでとう！ステージクリア！');
  }
}

function endGame(message) {
  isRunning = false;
  gameOverEl.style.display = 'flex';
  gameOverEl.firstChild.textContent = message;
  cancelAnimationFrame(frameId);
}

function gameLoop() {
  if (!isRunning) return;
  updatePlayer();
  if (Math.random() < 0.04) {
    createStar();
  }
  updateStars();
  checkGameOver();
  frameId = requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', (event) => {
  if (!isRunning) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    keys[event.key] = true;
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    keys[event.key] = false;
  }
});

gameArea.addEventListener('touchstart', (event) => {
  if (!isRunning) return;
  event.preventDefault();
  const rect = gameArea.getBoundingClientRect();
  touchX = event.touches[0].clientX - rect.left;
});

gameArea.addEventListener('touchmove', (event) => {
  if (!isRunning) return;
  event.preventDefault();
  const rect = gameArea.getBoundingClientRect();
  touchX = event.touches[0].clientX - rect.left;
});

gameArea.addEventListener('touchend', (event) => {
  touchX = null;
});

restartBtn.addEventListener('click', () => {
  location.reload();
});

function updateGameSize() {
  gameHeight = gameArea.clientHeight;
}

window.addEventListener('resize', updateGameSize);

setPlayerPosition();
updateGameSize();
gameLoop();
