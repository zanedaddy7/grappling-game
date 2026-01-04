# 🪝 Grappling Hook Game - Multiplayer Edition

A fun 3D grappling hook game with multiplayer support! Swing between buildings, fight werewolves, and play with friends!

## Setup

### Single Player (Easiest)
1. Just open `index.html` in your web browser
2. Click to start playing
3. That's it! Works immediately.

### Multiplayer (Play with Friends)

**First Time Setup:**
1. Install Node.js from https://nodejs.org/ (if you don't have it)
2. Open terminal/command prompt in this folder
3. Run: `npm install` (installs WebSocket library)
4. Run: `npm start` (starts the server - keep this window open!)

**To Play:**
1. Open `index.html` in your browser
2. Open `index.html` in another browser window/tab (or have a friend do it)
3. Both players will see each other as blue avatars!

**See MULTIPLAYER_SETUP.md for detailed instructions!**

## How to Play

- **WASD** - Move (forward, backward, left, right)
- **Mouse** - Look around (first-person view)
- **Left Click** - Grapple onto buildings/poles OR shoot (if you have a gun)
- **Release Click** - Release grapple
- **Space** - Jump
- **Shift** - Sprint

## Features

- **3D Graphics** - Full 3D environment using Three.js
- **First-Person View** - Immersive camera controls
- **Grappling Hook** - Click on buildings/poles to grapple and swing
- **Multiplayer** - Play with friends in real-time
- **Werewolf Enemy** - Chases you with growling sounds
- **Gun System** - Pick up guns and shoot
- **Buildings with Windows** - Lit windows for atmosphere
- **Suspension Bridge** - New York-style bridge to traverse
- **Nighttime Setting** - Dark sky with stars

## Multiplayer Details

- Players appear as blue avatars
- See other players' movements in real-time
- Other players' bullets appear in red
- Your bullets appear in yellow
- Position updates every few frames for smooth movement

## Game Mechanics

- **Grappling**: Click on buildings/poles within 100 units to grapple
- **Gun Pickups**: Walk near green glowing guns to pick them up
- **Shooting**: Click to shoot when you have a gun (30 ammo per gun)
- **Werewolf**: Slows down when shot
- **Multiplayer**: Connect to server to see other players

## Technical Details

- Built with **Three.js** for 3D rendering
- Uses **WebSocket** for multiplayer (ws library)
- Real-time synchronization of player positions and actions
- Server runs on port 3000 (or PORT environment variable)

## 🌐 Deploy Online

Want to make it a website? See **DEPLOY.md** for step-by-step instructions!

**Quick deploy options:**
- **Render.com** (easiest, free tier)
- **Railway.app** (simple, fast)
- **Heroku** (classic choice)
- **Fly.io** (global edge)

After deployment, share your URL and friends can join instantly!

**Have fun swinging with friends!** 🪝🏙️👥
