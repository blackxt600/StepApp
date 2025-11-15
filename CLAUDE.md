# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a classic breakout/brick-breaker game implemented in vanilla JavaScript using HTML5 Canvas. The game is a single-page application with no build process or dependencies.

## Running the Game

Simply open `index.html` in a web browser. No build step, server, or package installation is required.

## Architecture

The game follows a straightforward procedural architecture with a single game loop:

- **Game Loop**: `draw()` function (game.js:230) runs via `requestAnimationFrame`, handling rendering and physics in each frame
- **Game State**: Managed through global variables (`score`, `lives`, `gameRunning`, `bricks` array)
- **Physics**: Ball movement and collision detection happen in `moveBall()` (game.js:153) and `collisionDetection()` (game.js:118)
- **Input Handling**: Dual control system - keyboard (arrow keys) and mouse events directly modify paddle position

## Key Game Mechanics

- **Canvas Dimensions**: 800x600px (hardcoded in index.html:16)
- **Brick Grid**: 5 rows × 9 columns configuration (game.js:30-38)
- **Collision System**: Simple AABB (axis-aligned bounding box) detection
- **Paddle Physics**: Ball angle varies based on hit position on paddle (game.js:171-175)
- **Win Condition**: All bricks destroyed (score === 450)
- **Lose Condition**: 3 lives lost

## Configuration Objects

Game parameters are defined in configuration objects at the top of game.js:

- `ball` (game.js:12-19): Position, velocity (dx/dy), radius
- `paddle` (game.js:22-27): Dimensions, position, speed
- `brick` (game.js:30-38): Grid layout, dimensions, spacing, offsets

To adjust difficulty, modify speeds in these objects or change the brick grid dimensions.
