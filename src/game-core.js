import { SoundFX } from './audio.js';

export class GameEngine {
  constructor() {
    this.gravity = 1000;
    this.acceleration = 1200;
    this.maxSpeed = 300;
    this.friction = 8;
    this.jumpForce = -500;
    this.player = {
      x: 50,
      y: 50,
      width: 32,
      height: 48,
      vx: 0,
      vy: 0,
      isOnGround: false,
      isGrown: false
    };
    this.inputs = {
      left: false,
      right: false,
      jump: false
    };
    this.platforms = [];
    this.enemies = [];
    this.coins = [];
    this.flagpole = null;
    this.lives = 3;
    this.score = 0;
    this.coinCount = 0;
    this.gameOver = false;
    this.gameWon = false;
    this.levelWidth = 3000;
  }

  checkCollision(rect1, rect2) {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  update(dt) {
    if (this.gameOver || this.gameWon) return;

    // Handle Jump input
    if (this.inputs.jump && this.player.isOnGround) {
      this.player.vy = this.jumpForce;
      this.player.isOnGround = false;
      SoundFX.jump();
    }

    // Apply horizontal acceleration
    if (this.inputs.right) {
      this.player.vx += this.acceleration * dt;
    } else if (this.inputs.left) {
      this.player.vx -= this.acceleration * dt;
    } else {
      this.player.vx -= this.player.vx * this.friction * dt;
      if (Math.abs(this.player.vx) < 1) this.player.vx = 0;
    }

    // Clamp speed
    if (this.player.vx > this.maxSpeed) this.player.vx = this.maxSpeed;
    if (this.player.vx < -this.maxSpeed) this.player.vx = -this.maxSpeed;

    // Move horizontally and resolve collisions
    this.player.x += this.player.vx * dt;
    for (const platform of this.platforms) {
      if (this.checkCollision(this.player, platform)) {
        if (this.player.vx > 0) {
          this.player.x = platform.x - this.player.width;
        } else if (this.player.vx < 0) {
          this.player.x = platform.x + platform.width;
        }
        this.player.vx = 0;
      }
    }

    // Apply gravity
    if (!this.player.isOnGround) {
      this.player.vy += this.gravity * dt;
    }

    // Move vertically and resolve collisions
    this.player.y += this.player.vy * dt;
    this.player.isOnGround = false;

    for (const platform of this.platforms) {
      if (this.checkCollision(this.player, platform)) {
        if (this.player.vy > 0) {
          this.player.y = platform.y - this.player.height;
          this.player.vy = 0;
          this.player.isOnGround = true;
        } else if (this.player.vy < 0) {
          this.player.y = platform.y + platform.height;
          this.player.vy = 0;
        }
      }
    }

    // Check coin collection
    for (const coin of this.coins) {
      if (!coin.collected && this.checkCollision(this.player, coin)) {
        coin.collected = true;
        this.coinCount += 1;
        this.score += 100;
        SoundFX.coin();
      }
    }

    // Check flagpole contact
    if (this.flagpole && this.checkCollision(this.player, this.flagpole)) {
      if (!this.gameWon) {
        SoundFX.levelClear();
      }
      this.gameWon = true;
      this.player.vx = 0;
      this.player.vy = 0;
    }

    // Check pit fall
    if (this.player.y > 600) {
      this.lives -= 1;
      SoundFX.death();
      if (this.lives <= 0) {
        this.gameOver = true;
      } else {
        // Reset player
        this.player.x = 50;
        this.player.y = 50;
        this.player.vx = 0;
        this.player.vy = 0;
      }
    }

    // Update Enemies and check player contact
    for (const enemy of this.enemies) {
      if (enemy.isDead) continue;

      enemy.x += enemy.vx * dt;

      for (const platform of this.platforms) {
        if (this.checkCollision(enemy, platform)) {
          enemy.vx = -enemy.vx;
          enemy.x += enemy.vx * dt;
        }
      }

      if (this.checkCollision(this.player, enemy)) {
        const isStomp = this.player.vy > 0 && (this.player.y + this.player.height - this.player.vy * dt) <= enemy.y + 10;
        if (isStomp) {
          enemy.isDead = true;
          this.player.vy = this.jumpForce * 0.6;
          SoundFX.stomp();
        } else {
          if (this.player.isGrown) {
            this.player.isGrown = false;
            enemy.vx = -enemy.vx;
            this.player.x += (this.player.x < enemy.x) ? -40 : 40;
          } else {
            this.lives -= 1;
            SoundFX.death();
            if (this.lives <= 0) {
              this.gameOver = true;
            } else {
              this.player.x = 50;
              this.player.y = 50;
              this.player.vx = 0;
              this.player.vy = 0;
            }
          }
        }
      }
    }
  }
}
