import { GameEngine } from './game-core.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const hudScore = document.getElementById('hud-score');
const hudCoins = document.getElementById('hud-coins');
const hudLives = document.getElementById('hud-lives');

const startScreen = document.getElementById('start-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const victoryScreen = document.getElementById('victory-screen');

const startBtn = document.getElementById('start-btn');
const retryBtn = document.getElementById('retry-btn');
const restartBtn = document.getElementById('restart-btn');

let engine;
let lastTime = 0;
let animationFrameId;

function initGame() {
  engine = new GameEngine();
  
  // Build Level Layout
  // Floor platforms
  engine.platforms.push({ x: 0, y: 432, width: 1000, height: 48 });
  engine.platforms.push({ x: 1100, y: 432, width: 800, height: 48 }); // pit gap
  engine.platforms.push({ x: 2000, y: 432, width: 1000, height: 48 }); // pit gap
  
  // Custom Mario platforms/pipes
  engine.platforms.push({ x: 250, y: 320, width: 120, height: 32 }); // Brick platform
  engine.platforms.push({ x: 450, y: 352, width: 64, height: 80 });  // Green pipe
  engine.platforms.push({ x: 700, y: 240, width: 160, height: 32 }); // Upper platform
  engine.platforms.push({ x: 1300, y: 352, width: 64, height: 80 }); // Another pipe
  engine.platforms.push({ x: 1500, y: 300, width: 150, height: 32 }); // Hanging platform
  engine.platforms.push({ x: 2300, y: 384, width: 96, height: 48 });  // Stair step
  engine.platforms.push({ x: 2348, y: 336, width: 48, height: 96 });  // Stair step 2

  // Flagpole
  engine.flagpole = { x: 2750, y: 144, width: 16, height: 288 };

  // Coins
  engine.coins = [
    { x: 280, y: 280, width: 16, height: 16, collected: false },
    { x: 310, y: 280, width: 16, height: 16, collected: false },
    { x: 340, y: 280, width: 16, height: 16, collected: false },
    { x: 720, y: 200, width: 16, height: 16, collected: false },
    { x: 750, y: 200, width: 16, height: 16, collected: false },
    { x: 780, y: 200, width: 16, height: 16, collected: false },
    { x: 1520, y: 260, width: 16, height: 16, collected: false },
    { x: 1570, y: 260, width: 16, height: 16, collected: false },
  ];

  // Enemies (Goombas)
  engine.enemies = [
    { x: 600, y: 400, width: 32, height: 32, vx: -80, isDead: false },
    { x: 1250, y: 400, width: 32, height: 32, vx: -80, isDead: false },
    { x: 1600, y: 400, width: 32, height: 32, vx: -80, isDead: false },
    { x: 2150, y: 400, width: 32, height: 32, vx: -80, isDead: false },
  ];
}

function handleInput(e, isPressed) {
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    engine.inputs.right = isPressed;
  }
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    engine.inputs.left = isPressed;
  }
  if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
    engine.inputs.jump = isPressed;
  }
}

window.addEventListener('keydown', (e) => handleInput(e, true));
window.addEventListener('keyup', (e) => handleInput(e, false));

function drawLevel() {
  // Clear screen
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Calculate camera/scroll translation
  let cameraX = engine.player.x - canvas.width / 2;
  if (cameraX < 0) cameraX = 0;
  if (cameraX > engine.levelWidth - canvas.width) cameraX = engine.levelWidth - canvas.width;

  ctx.save();
  ctx.translate(-cameraX, 0);

  // Draw Sky background
  ctx.fillStyle = '#5c94fc';
  ctx.fillRect(cameraX, 0, canvas.width, canvas.height);

  // Draw clouds & scenic mountains (simple procedurals)
  ctx.fillStyle = '#9cd0fc';
  ctx.fillRect(100, 350, 150, 82);
  ctx.fillRect(800, 350, 200, 82);
  ctx.fillRect(1600, 350, 180, 82);

  // Draw platforms
  for (const platform of engine.platforms) {
    ctx.fillStyle = '#c84c0c'; // Brick / dirt color
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    
    // Draw brick detailing
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
  }

  // Draw Flagpole
  if (engine.flagpole) {
    ctx.fillStyle = '#fcfcfc';
    ctx.fillRect(engine.flagpole.x, engine.flagpole.y, engine.flagpole.width, engine.flagpole.height);
    
    // Green flag
    ctx.fillStyle = '#00a800';
    ctx.fillRect(engine.flagpole.x - 30, engine.flagpole.y + 10, 30, 20);
  }

  // Draw Coins
  for (const coin of engine.coins) {
    if (!coin.collected) {
      ctx.fillStyle = '#fcf800';
      ctx.beginPath();
      ctx.arc(coin.x + coin.width / 2, coin.y + coin.height / 2, coin.width / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw Enemies (Goombas)
  for (const enemy of engine.enemies) {
    if (!enemy.isDead) {
      ctx.fillStyle = '#a81000'; // Goomba reddish brown
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      
      // Face
      ctx.fillStyle = '#fcfcfc';
      ctx.fillRect(enemy.x + 6, enemy.y + 8, 4, 8);
      ctx.fillRect(enemy.x + 22, enemy.y + 8, 4, 8);
      ctx.fillStyle = '#000';
      ctx.fillRect(enemy.x + 6, enemy.y + 12, 4, 4);
      ctx.fillRect(enemy.x + 22, enemy.y + 12, 4, 4);
    }
  }

  // Draw Player
  ctx.fillStyle = '#fc2800'; // Red shirt/cap
  ctx.fillRect(engine.player.x, engine.player.y, engine.player.width, engine.player.height);
  // Blue overalls details
  ctx.fillStyle = '#0028fc';
  ctx.fillRect(engine.player.x + 4, engine.player.y + 24, engine.player.width - 8, engine.player.height - 24);

  ctx.restore();
}

function updateHUD() {
  hudScore.textContent = String(engine.score).padStart(6, '0');
  hudCoins.textContent = `x${String(engine.coinCount).padStart(2, '0')}`;
  hudLives.textContent = engine.lives;
}

function gameLoop(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.1); // cap dt at 100ms to avoid physics explosions
  lastTime = time;

  engine.update(dt);
  drawLevel();
  updateHUD();

  if (engine.gameOver) {
    gameoverScreen.classList.remove('hidden');
    cancelAnimationFrame(animationFrameId);
  } else if (engine.gameWon) {
    victoryScreen.classList.remove('hidden');
    cancelAnimationFrame(animationFrameId);
  } else {
    animationFrameId = requestAnimationFrame(gameLoop);
  }
}

function startGame() {
  initGame();
  startScreen.classList.add('hidden');
  gameoverScreen.classList.add('hidden');
  victoryScreen.classList.add('hidden');
  lastTime = performance.now();
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', startGame);
retryBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
initGame();
drawLevel();
updateHUD();
