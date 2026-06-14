# DumbMario

A playable 2D side-scrolling platformer game built with HTML5 Canvas, Vanilla JavaScript, and CSS.

## Features
- **Player Physics**: Horizontal movement, acceleration, friction, and vertical gravity with variable jumping.
- **Goomba Enemies**: Move back and forth and fall off edges. Jump on top of them to defeat them, or avoid them so you don't lose lives!
- **Collectibles**: Coins scattered across the platforms to boost your score.
- **Level Design**: Platforms, pipes, staircases, and a final flagpole to complete the course.
- **Retro UI Overlays**: Interactive HUD, title start screen, game over screen, and victory overlays.
- **Native Test Suite**: Fully covered by unit tests using Node.js's built-in test runner.

## How to Play
1. Start a local server:
   ```bash
   npx http-server
   ```
2. Open the URL (usually `http://localhost:8080`) in your web browser.
3. Controls:
   - **Move Left**: `Left Arrow` or `A`
   - **Move Right**: `Right Arrow` or `D`
   - **Jump**: `Up Arrow`, `W`, or `Spacebar`

## Testing
Run the unit test suite locally:
```bash
npm test
```
