# 🎮 Multiplayer Setup Guide

## Quick Start

### Step 1: Install Node.js
If you don't have Node.js installed:
1. Go to https://nodejs.org/
2. Download and install Node.js (LTS version)
3. Restart your computer if needed

### Step 2: Install Dependencies
Open a terminal/command prompt in the game folder and run:
```bash
npm install
```

This will install the `ws` (WebSocket) library needed for the server.

### Step 3: Start the Server
In the same terminal, run:
```bash
npm start
```

You should see: `Multiplayer server running on ws://localhost:8080`

**Keep this terminal window open!** The server needs to keep running.

### Step 4: Open the Game
1. Open `index.html` in your web browser (double-click it or right-click → Open with browser)
2. Click to start the game
3. You should see "Connected to multiplayer server" in the browser console (F12)

### Step 5: Add More Players
1. Open another browser window/tab
2. Open `index.html` again in that window
3. Click to start
4. You should now see the other player as a blue avatar!

## Troubleshooting

**Server won't start?**
- Make sure Node.js is installed: `node --version`
- Make sure you're in the game folder
- Try: `npm install` again

**Can't see other players?**
- Make sure the server is running (check terminal)
- Open browser console (F12) and check for errors
- Make sure both windows are connected (should see "Connected to multiplayer server")

**Server says "port already in use"?**
- Another server might be running
- Close other terminals or change the port in `server.js` (line 3)

## Playing Solo

If you don't want to run the server, just open `index.html` - the game works fine solo! You'll see a message in the console saying multiplayer isn't available, but the game still works.

## Tips

- Each browser window = one player
- Players appear as blue avatars
- You can see other players move, shoot, and grapple in real-time
- Other players' bullets appear in red
- Your bullets appear in yellow

Enjoy playing with friends! 🎮👥


