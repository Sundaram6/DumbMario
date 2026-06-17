import { GameEngine } from './game-core.js';
import { SoundFX } from './audio.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const hudScore = document.getElementById('hud-score');
const hudCoins = document.getElementById('hud-coins');
const hudLives = document.getElementById('hud-lives');
const hudLevel = document.getElementById('hud-level') || null;

const startScreen = document.getElementById('start-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const victoryScreen = document.getElementById('victory-screen');

const startBtn = document.getElementById('start-btn');
const retryBtn = document.getElementById('retry-btn');
const restartBtn = document.getElementById('restart-btn');

let engine;
let lastTime = 0;
let animationFrameId;
let currentLevel = 0;
let levelTransitioning = false;

// Levels Configuration
const levels = [
  // Level 1: The Basics
  (e) => {
    e.levelWidth = 3000;
    e.platforms.push({ x: 0, y: 432, width: 1000, height: 48 });
    e.platforms.push({ x: 1100, y: 432, width: 800, height: 48 });
    e.platforms.push({ x: 2000, y: 432, width: 1000, height: 48 });
    
    e.platforms.push({ x: 250, y: 320, width: 120, height: 32 });
    e.platforms.push({ x: 450, y: 352, width: 64, height: 80 }); 
    e.platforms.push({ x: 700, y: 240, width: 160, height: 32 });
    e.platforms.push({ x: 1300, y: 352, width: 64, height: 80 });
    e.platforms.push({ x: 1500, y: 300, width: 150, height: 32 });
    e.platforms.push({ x: 2300, y: 384, width: 96, height: 48 }); 
    e.platforms.push({ x: 2348, y: 336, width: 48, height: 96 });

    e.flagpole = { x: 2750, y: 144, width: 16, height: 288 };

    e.coins = [
      { x: 280, y: 280, width: 16, height: 16, collected: false },
      { x: 310, y: 280, width: 16, height: 16, collected: false },
      { x: 340, y: 280, width: 16, height: 16, collected: false },
      { x: 720, y: 200, width: 16, height: 16, collected: false },
      { x: 750, y: 200, width: 16, height: 16, collected: false },
      { x: 780, y: 200, width: 16, height: 16, collected: false },
    ];

    e.enemies = [
      { x: 600, y: 400, width: 32, height: 32, vx: -80, isDead: false },
      { x: 1250, y: 400, width: 32, height: 32, vx: -80, isDead: false },
      { x: 1600, y: 400, width: 32, height: 32, vx: -80, isDead: false },
    ];
  },
  // Level 2: More Pits, More Enemies
  (e) => {
    e.levelWidth = 3500;
    e.platforms.push({ x: 0, y: 432, width: 600, height: 48 });
    e.platforms.push({ x: 750, y: 432, width: 600, height: 48 });
    e.platforms.push({ x: 1500, y: 432, width: 500, height: 48 });
    e.platforms.push({ x: 2200, y: 432, width: 1300, height: 48 });

    e.platforms.push({ x: 400, y: 320, width: 150, height: 32 });
    e.platforms.push({ x: 900, y: 280, width: 100, height: 32 });
    e.platforms.push({ x: 1100, y: 200, width: 100, height: 32 });
    e.platforms.push({ x: 1700, y: 350, width: 64, height: 82 }); // pipe
    e.platforms.push({ x: 1850, y: 250, width: 64, height: 182 }); // taller pipe
    
    e.flagpole = { x: 3200, y: 144, width: 16, height: 288 };

    e.coins = [
      { x: 450, y: 280, width: 16, height: 16, collected: false },
      { x: 930, y: 240, width: 16, height: 16, collected: false },
      { x: 1130, y: 160, width: 16, height: 16, collected: false },
      { x: 1720, y: 310, width: 16, height: 16, collected: false },
      { x: 1870, y: 210, width: 16, height: 16, collected: false },
    ];

    e.enemies = [
      { x: 500, y: 400, width: 32, height: 32, vx: -100, isDead: false },
      { x: 950, y: 400, width: 32, height: 32, vx: -100, isDead: false },
      { x: 1600, y: 400, width: 32, height: 32, vx: -120, isDead: false },
      { x: 2500, y: 400, width: 32, height: 32, vx: -100, isDead: false },
      { x: 2700, y: 400, width: 32, height: 32, vx: -100, isDead: false },
    ];
  },
  // Level 3: The Ascent
  (e) => {
    e.levelWidth = 4000;
    e.platforms.push({ x: 0, y: 432, width: 800, height: 48 });
    e.platforms.push({ x: 1000, y: 432, width: 400, height: 48 });
    e.platforms.push({ x: 1600, y: 432, width: 400, height: 48 });
    e.platforms.push({ x: 2200, y: 432, width: 1800, height: 48 });

    // Staircase up
    for(let i=0; i<8; i++) {
      e.platforms.push({ x: 2300 + i*48, y: 432 - (i+1)*48, width: 48, height: (i+1)*48 });
    }

    e.flagpole = { x: 3700, y: 144, width: 16, height: 288 };

    e.coins = [
      { x: 500, y: 300, width: 16, height: 16, collected: false },
      { x: 550, y: 300, width: 16, height: 16, collected: false },
      { x: 1100, y: 250, width: 16, height: 16, collected: false },
      { x: 1150, y: 250, width: 16, height: 16, collected: false },
      { x: 1700, y: 200, width: 16, height: 16, collected: false },
    ];

    e.enemies = [
      { x: 700, y: 400, width: 32, height: 32, vx: -150, isDead: false },
      { x: 1200, y: 400, width: 32, height: 32, vx: -100, isDead: false },
      { x: 1800, y: 400, width: 32, height: 32, vx: -100, isDead: false },
      { x: 2900, y: 400, width: 32, height: 32, vx: -120, isDead: false },
      { x: 3100, y: 400, width: 32, height: 32, vx: -120, isDead: false },
    ];
  }
];

function initGame(levelIndex = 0, keepStats = false) {
  let oldScore = 0;
  let oldCoins = 0;
  let oldLives = 3;
  if (keepStats && engine) {
    oldScore = engine.score;
    oldCoins = engine.coinCount;
    oldLives = engine.lives;
  }

  engine = new GameEngine();
  
  if (keepStats) {
    engine.score = oldScore;
    engine.coinCount = oldCoins;
    engine.lives = oldLives;
  }

  currentLevel = levelIndex;
  levels[currentLevel](engine);
  levelTransitioning = false;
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

window.addEventListener('keydown', (e) => {
  // Prevent scrolling with arrows/space
  if(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) > -1) {
    e.preventDefault();
  }
  handleInput(e, true);
});
window.addEventListener('keyup', (e) => handleInput(e, false));

function roundedRect(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawCloud(x, y, scale = 1, color = '#ffffff', alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y + 12 * scale, 22 * scale, 0, Math.PI * 2);
  ctx.arc(x + 28 * scale, y, 30 * scale, 0, Math.PI * 2);
  ctx.arc(x + 64 * scale, y + 10 * scale, 24 * scale, 0, Math.PI * 2);
  ctx.arc(x + 36 * scale, y + 22 * scale, 28 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackground(cameraX) {
  const themes = [
    {
      sky: ['#71b7ff', '#9ad8ff', '#e5f7ff'],
      haze: 'rgba(255,255,255,0.28)',
      hillFar: '#78b96d',
      hillNear: '#4f9b57',
      cloud: '#ffffff',
      sun: '#fff4a8'
    },
    {
      sky: ['#0b1238', '#18296e', '#4b5eb5'],
      haze: 'rgba(154,183,255,0.18)',
      hillFar: '#273b72',
      hillNear: '#1b2d5f',
      cloud: '#b7c7ff',
      sun: '#f7f1c2'
    },
    {
      sky: ['#ff7b3a', '#ffc45d', '#fff1a8'],
      haze: 'rgba(255,220,143,0.3)',
      hillFar: '#a45f53',
      hillNear: '#6d7841',
      cloud: '#fff7dc',
      sun: '#fff0a6'
    }
  ];
  const theme = themes[currentLevel] || themes[0];

  const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGradient.addColorStop(0, theme.sky[0]);
  bgGradient.addColorStop(0.56, theme.sky[1]);
  bgGradient.addColorStop(1, theme.sky[2]);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.globalAlpha = currentLevel === 1 ? 0.9 : 0.78;
  ctx.fillStyle = theme.sun;
  ctx.shadowColor = theme.sun;
  ctx.shadowBlur = currentLevel === 1 ? 8 : 30;
  ctx.beginPath();
  ctx.arc(canvas.width - 118 + cameraX * 0.03, 86, currentLevel === 1 ? 24 : 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = theme.haze;
  for (let y = 135; y < 340; y += 42) {
    ctx.fillRect(0, y, canvas.width, 1);
  }

  drawCloud(80 - (cameraX * 0.16 % 980), 88, 0.75, theme.cloud, 0.82);
  drawCloud(420 - (cameraX * 0.12 % 980), 132, 0.55, theme.cloud, 0.64);
  drawCloud(780 - (cameraX * 0.18 % 980), 78, 0.9, theme.cloud, 0.72);
  drawCloud(1040 - (cameraX * 0.16 % 980), 112, 0.68, theme.cloud, 0.62);

  ctx.save();
  ctx.translate(-(cameraX * 0.08) % 420, 0);
  ctx.fillStyle = theme.hillFar;
  for (let x = -420; x < canvas.width + 520; x += 280) {
    ctx.beginPath();
    ctx.moveTo(x, 432);
    ctx.quadraticCurveTo(x + 130, 220, x + 280, 432);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(-(cameraX * 0.14) % 520, 0);
  ctx.fillStyle = theme.hillNear;
  for (let x = -520; x < canvas.width + 620; x += 360) {
    ctx.beginPath();
    ctx.moveTo(x, 432);
    ctx.quadraticCurveTo(x + 150, 270, x + 360, 432);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlatform(platform) {
  const isPipe = platform.width <= 70 && platform.height >= 70;

  if (isPipe) {
    const pipeGrad = ctx.createLinearGradient(platform.x, platform.y, platform.x + platform.width, platform.y);
    pipeGrad.addColorStop(0, '#0f7438');
    pipeGrad.addColorStop(0.35, '#34c85f');
    pipeGrad.addColorStop(0.62, '#91f07a');
    pipeGrad.addColorStop(1, '#0d5f32');
    ctx.fillStyle = pipeGrad;
    roundedRect(platform.x, platform.y, platform.width, platform.height, 6);
    ctx.fill();
    ctx.fillStyle = '#147d3e';
    roundedRect(platform.x - 8, platform.y, platform.width + 16, 18, 5);
    ctx.fill();
    ctx.strokeStyle = '#094421';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillRect(platform.x + 12, platform.y + 22, 7, platform.height - 28);
    return;
  }

  const topHeight = Math.min(14, platform.height);
  const bodyGrad = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + platform.height);
  bodyGrad.addColorStop(0, '#d9813e');
  bodyGrad.addColorStop(1, '#8f3e1d');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

  ctx.fillStyle = '#6b351f';
  for (let x = platform.x; x < platform.x + platform.width; x += 32) {
    for (let y = platform.y + topHeight; y < platform.y + platform.height; y += 24) {
      const offset = ((y - platform.y) / 24) % 2 ? 16 : 0;
      ctx.fillRect(x + offset, y, 2, 18);
    }
  }

  const grassGrad = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + topHeight);
  grassGrad.addColorStop(0, '#76d65f');
  grassGrad.addColorStop(1, '#2e9b47');
  ctx.fillStyle = grassGrad;
  ctx.fillRect(platform.x, platform.y, platform.width, topHeight);

  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(platform.x, platform.y + 2);
  ctx.lineTo(platform.x + platform.width, platform.y + 2);
  ctx.stroke();

  ctx.strokeStyle = '#5b2a18';
  ctx.lineWidth = 2;
  ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
}

function drawFlagpole() {
  if (!engine.flagpole) return;

  const pole = engine.flagpole;
  const poleGrad = ctx.createLinearGradient(pole.x, pole.y, pole.x + pole.width, pole.y);
  poleGrad.addColorStop(0, '#b8c1c8');
  poleGrad.addColorStop(0.5, '#ffffff');
  poleGrad.addColorStop(1, '#7f8992');
  ctx.fillStyle = poleGrad;
  roundedRect(pole.x, pole.y, pole.width, pole.height, 8);
  ctx.fill();

  ctx.fillStyle = '#f5d24b';
  ctx.beginPath();
  ctx.arc(pole.x + pole.width / 2, pole.y - 7, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#27cf62';
  ctx.beginPath();
  ctx.moveTo(pole.x, pole.y + 18);
  ctx.lineTo(pole.x - 58, pole.y + 34);
  ctx.lineTo(pole.x, pole.y + 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(pole.x - 48, pole.y + 35, 30, 4);
}

function drawCoin(coin, time) {
  const cx = coin.x + coin.width / 2;
  const cy = coin.y + coin.height / 2 + Math.sin(time / 180 + coin.x) * 2;
  const pulse = 1 + Math.sin(time / 150 + coin.x) * 0.08;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, 1);
  ctx.shadowColor = '#ffe75d';
  ctx.shadowBlur = 16;
  const coinGrad = ctx.createRadialGradient(-3, -4, 2, 0, 0, coin.width / 2 + 2);
  coinGrad.addColorStop(0, '#fff8a8');
  coinGrad.addColorStop(0.45, '#ffd83d');
  coinGrad.addColorStop(1, '#c88812');
  ctx.fillStyle = coinGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, coin.width * 0.42, coin.height * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#fff4a5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-1, -6);
  ctx.lineTo(-1, 6);
  ctx.stroke();
  ctx.restore();
}

function drawEnemy(enemy, time) {
  const bob = Math.sin(time / 110 + enemy.x * 0.03) * 1.5;
  const x = enemy.x;
  const y = enemy.y + bob;

  ctx.save();
  const bodyGrad = ctx.createLinearGradient(x, y, x, y + enemy.height);
  bodyGrad.addColorStop(0, '#b46b32');
  bodyGrad.addColorStop(0.58, '#7c3d24');
  bodyGrad.addColorStop(1, '#4d2118');
  ctx.fillStyle = bodyGrad;
  roundedRect(x + 1, y + 5, enemy.width - 2, enemy.height - 3, 10);
  ctx.fill();

  ctx.fillStyle = '#f0c083';
  ctx.beginPath();
  ctx.ellipse(x + 16, y + 20, 13, 8, 0, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + 10, y + 14, 4, 0, Math.PI * 2);
  ctx.arc(x + 22, y + 14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#151515';
  ctx.fillRect(x + 10, y + 14, 3, 4);
  ctx.fillRect(x + 19, y + 14, 3, 4);

  ctx.fillStyle = '#2b1712';
  ctx.fillRect(x + 4, y + 29, 9, 4);
  ctx.fillRect(x + 19, y + 29, 9, 4);
  ctx.restore();
}

function drawPlayer(time) {
  const player = engine.player;
  const facingLeft = player.vx < -5;
  const step = Math.sin(time / 75) * (Math.abs(player.vx) > 25 && player.isOnGround ? 3 : 0);
  const x = player.x;
  const y = player.y;

  ctx.save();
  if (facingLeft) {
    ctx.translate(x + player.width, 0);
    ctx.scale(-1, 1);
    ctx.translate(-x, 0);
  }

  ctx.fillStyle = '#4c2718';
  ctx.fillRect(x + 5, y + 43, 9, 5);
  ctx.fillRect(x + 18, y + 43, 10, 5);

  ctx.fillStyle = '#1f61d2';
  roundedRect(x + 6, y + 22, 20, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#ffc13b';
  ctx.fillRect(x + 10, y + 25, 4, 4);
  ctx.fillRect(x + 21, y + 25, 4, 4);

  ctx.fillStyle = '#e33625';
  ctx.fillRect(x + 6, y + 17, 20, 11);
  ctx.fillRect(x + 3, y + 27 + step, 7, 13);
  ctx.fillRect(x + 24, y + 27 - step, 7, 13);

  ctx.fillStyle = '#f5bf8f';
  roundedRect(x + 8, y + 6, 20, 17, 5);
  ctx.fill();
  ctx.fillStyle = '#e33625';
  roundedRect(x + 6, y + 2, 22, 8, 4);
  ctx.fill();
  ctx.fillRect(x + 18, y + 8, 12, 4);

  ctx.fillStyle = '#5b2b18';
  ctx.fillRect(x + 8, y + 10, 8, 4);
  ctx.fillRect(x + 19, y + 16, 8, 3);
  ctx.fillStyle = '#111111';
  ctx.fillRect(x + 22, y + 11, 3, 4);
  ctx.restore();
}

function drawLevel() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  let cameraX = engine.player.x - canvas.width / 2;
  if (cameraX < 0) cameraX = 0;
  if (cameraX > engine.levelWidth - canvas.width) cameraX = engine.levelWidth - canvas.width;

  ctx.save();

  drawBackground(cameraX);

  ctx.translate(-cameraX, 0);

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.24)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  for (const platform of engine.platforms) {
    drawPlatform(platform);
  }
  ctx.restore();

  drawFlagpole();

  for (const coin of engine.coins) {
    if (!coin.collected) {
      drawCoin(coin, performance.now());
    }
  }

  for (const enemy of engine.enemies) {
    if (!enemy.isDead) {
      drawEnemy(enemy, performance.now());
    }
  }

  drawPlayer(performance.now());

  ctx.restore();

  // Draw Level Transition overlay if needed
  if (levelTransitioning) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = '30px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText(`LEVEL ${currentLevel + 1} CLEAR!`, canvas.width/2, canvas.height/2);
  }
}

function updateHUD() {
  hudScore.textContent = String(engine.score).padStart(6, '0');
  hudCoins.textContent = `x${String(engine.coinCount).padStart(2, '0')}`;
  hudLives.textContent = engine.lives;
  if(hudLevel) hudLevel.textContent = currentLevel + 1;
}

function nextLevel() {
  if (currentLevel < levels.length - 1) {
    levelTransitioning = true;
    drawLevel(); // draw once to show the text
    setTimeout(() => {
      initGame(currentLevel + 1, true);
      levelTransitioning = false;
    }, 2000);
  } else {
    victoryScreen.classList.remove('hidden');
    cancelAnimationFrame(animationFrameId);
  }
}

function gameLoop(time) {
  if (levelTransitioning) {
    lastTime = time;
    animationFrameId = requestAnimationFrame(gameLoop);
    return;
  }

  const dt = Math.min((time - lastTime) / 1000, 0.1); 
  lastTime = time;

  engine.update(dt);
  drawLevel();
  updateHUD();

  if (engine.gameOver) {
    gameoverScreen.classList.remove('hidden');
    cancelAnimationFrame(animationFrameId);
  } else if (engine.gameWon) {
    nextLevel();
    // nextLevel will handle transitioning or victory screen
    if(currentLevel >= levels.length - 1) return; // Stop loop if it's the final victory
    animationFrameId = requestAnimationFrame(gameLoop);
  } else {
    animationFrameId = requestAnimationFrame(gameLoop);
  }
}

function startGame() {
  // Ensure AudioContext starts correctly upon user interaction
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    ctx.resume();
  } catch(e) {}

  initGame(0, false);
  startScreen.classList.add('hidden');
  gameoverScreen.classList.add('hidden');
  victoryScreen.classList.add('hidden');
  lastTime = performance.now();
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', startGame);
retryBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', () => {
  startGame();
});

initGame();
drawLevel();
updateHUD();
