import test from 'node:test';
import assert from 'node:assert';
import { GameEngine } from '../src/game-core.js';

test('Player falls under gravity when not on ground', () => {
  const engine = new GameEngine();
  const initialY = engine.player.y;
  engine.update(0.016); // simulate one frame (16ms)
  assert.ok(engine.player.y > initialY, 'Player Y coordinate should increase due to gravity');
  assert.ok(engine.player.vy > 0, 'Player vertical velocity should be positive');
});

test('Player moves right when right input is active', () => {
  const engine = new GameEngine();
  engine.inputs.right = true;
  engine.update(0.1);
  assert.ok(engine.player.vx > 0, 'Horizontal velocity should be positive');
  assert.ok(engine.player.x > 50, 'Player position should move right');
});

test('Friction slows down the player when no keys are pressed', () => {
  const engine = new GameEngine();
  engine.player.vx = 200;
  engine.update(0.1);
  assert.ok(engine.player.vx < 200, 'Horizontal velocity should decrease due to friction');
});

test('Player lands on platform and stops falling', () => {
  const engine = new GameEngine();
  // Set player above platform
  engine.player.x = 100;
  engine.player.y = 80;
  engine.player.vy = 200;
  // Platform at Y=100 with thickness 20
  engine.platforms = [{ x: 50, y: 100, width: 200, height: 20 }];
  engine.update(0.1); // Move player down, will intersect
  assert.strictEqual(engine.player.isOnGround, true, 'Player should land on ground');
  assert.strictEqual(engine.player.vy, 0, 'Velocity Y should be reset to 0');
  assert.ok(engine.player.y <= 100 - engine.player.height, 'Player Y should snap to platform top');
});

test('Player jump input triggers jump only if on ground', () => {
  const engine = new GameEngine();
  engine.player.isOnGround = false;
  engine.inputs.jump = true;
  engine.update(0.1);
  assert.ok(engine.player.vy >= 0, 'Should not jump in mid-air');

  engine.player.isOnGround = true;
  engine.player.vy = 0;
  engine.update(0.016);
  assert.ok(engine.player.vy < 0, 'Jumping should set negative Y velocity');
});

test('Player stomps Goomba from above and defeats it', () => {
  const engine = new GameEngine();
  engine.player.x = 100;
  engine.player.y = 50;
  engine.player.vy = 100; // falling down

  const goomba = { x: 100, y: 100, width: 32, height: 32, vx: -50, isDead: false };
  engine.enemies = [goomba];
  
  engine.update(0.1);
  assert.strictEqual(goomba.isDead, true, 'Goomba should be defeated');
  assert.ok(engine.player.vy < 0, 'Player should bounce upwards');
});

test('Goomba damages player on side-collision', () => {
  const engine = new GameEngine();
  engine.player.x = 100;
  engine.player.y = 100;
  engine.player.vy = 0;
  engine.lives = 3;

  const goomba = { x: 120, y: 100, width: 32, height: 32, vx: -50, isDead: false };
  engine.enemies = [goomba];

  engine.update(0.1);
  assert.strictEqual(engine.lives, 2, 'Player should lose a life on side collision');
});

test('Player collects coins', () => {
  const engine = new GameEngine();
  engine.player.x = 100;
  engine.player.y = 100;
  engine.coins = [{ x: 100, y: 100, width: 16, height: 16, collected: false }];
  engine.score = 0;
  engine.coinCount = 0;

  engine.update(0.1);
  assert.strictEqual(engine.coins[0].collected, true, 'Coin should be collected');
  assert.strictEqual(engine.coinCount, 1, 'Coins should be incremented');
  assert.strictEqual(engine.score, 100, 'Score should increase by 100');
});

test('Reaching flagpole wins the game', () => {
  const engine = new GameEngine();
  engine.player.x = 2000;
  engine.player.y = 100;
  engine.flagpole = { x: 2000, y: 50, width: 10, height: 300 };
  engine.gameWon = false;

  engine.update(0.1);
  assert.strictEqual(engine.gameWon, true, 'Flagpole should trigger gameWon state');
});




