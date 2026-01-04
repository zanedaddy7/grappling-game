const WebSocket = require('ws');
const express = require('express');
const http = require('http');
const path = require('path');

const app = express();
const server = http.createServer(app);

// Serve static files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));

// WebSocket server
const wss = new WebSocket.Server({ server });

const players = new Map();
let playerIdCounter = 0;

wss.on('connection', (ws) => {
    const playerId = `player_${playerIdCounter++}`;
    players.set(playerId, {
        id: playerId,
        ws: ws,
        position: { x: 0, y: 1.6, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        hasGun: false,
        ammo: 0
    });

    console.log(`Player ${playerId} connected. Total players: ${players.size}`);

    // Send current player their ID
    ws.send(JSON.stringify({
        type: 'playerId',
        id: playerId
    }));

    // Send all existing players to new player
    players.forEach((player, id) => {
        if (id !== playerId) {
            ws.send(JSON.stringify({
                type: 'playerJoined',
                player: {
                    id: player.id,
                    position: player.position,
                    rotation: player.rotation,
                    hasGun: player.hasGun,
                    ammo: player.ammo
                }
            }));
        }
    });

    // Broadcast new player to all others
    broadcastToOthers(playerId, {
        type: 'playerJoined',
        player: {
            id: playerId,
            position: players.get(playerId).position,
            rotation: players.get(playerId).rotation,
            hasGun: false,
            ammo: 0
        }
    });

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            const player = players.get(playerId);

            if (!player) return;

            switch (data.type) {
                case 'updatePosition':
                    player.position = data.position;
                    player.rotation = data.rotation;
                    // Broadcast to all other players
                    broadcastToOthers(playerId, {
                        type: 'playerUpdate',
                        playerId: playerId,
                        position: data.position,
                        rotation: data.rotation
                    });
                    break;

                case 'playerAction':
                    // Broadcast actions like shooting, grappling
                    broadcastToOthers(playerId, {
                        type: 'playerAction',
                        playerId: playerId,
                        action: data.action,
                        data: data.data
                    });
                    break;

                case 'playerState':
                    player.hasGun = data.hasGun || false;
                    player.ammo = data.ammo || 0;
                    broadcastToOthers(playerId, {
                        type: 'playerState',
                        playerId: playerId,
                        hasGun: player.hasGun,
                        ammo: player.ammo
                    });
                    break;
            }
        } catch (error) {
            console.error('Error parsing message:', error);
        }
    });

    ws.on('close', () => {
        console.log(`Player ${playerId} disconnected`);
        players.delete(playerId);
        // Notify all other players
        broadcastToAll({
            type: 'playerLeft',
            playerId: playerId
        });
    });
});

function broadcastToOthers(excludeId, message) {
    const data = JSON.stringify(message);
    players.forEach((player, id) => {
        if (id !== excludeId && player.ws.readyState === WebSocket.OPEN) {
            player.ws.send(data);
        }
    });
}

function broadcastToAll(message) {
    const data = JSON.stringify(message);
    players.forEach((player) => {
        if (player.ws.readyState === WebSocket.OPEN) {
            player.ws.send(data);
        }
    });
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Game server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});

