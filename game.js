// Game state
let gameState = {
    gameActive: false,
    grapples: 0,
    totalDistance: 0,
    startPosition: null,
    hasGun: false,
    ammo: 0
};

// Three.js setup
let scene, camera, renderer;
let buildings = [];
let poles = [];
let gunPickups = [];
let bullets = [];
let werewolf = null;
let player;
let lastShotTime = 0;
const shootCooldown = 200; // milliseconds

// Multiplayer
let socket = null;
let myPlayerId = null;
let otherPlayers = new Map();
let playerMeshes = new Map();
let moveForward = false;
let moveBackward = false;
let moveLeft = false;
let moveRight = false;
let canJump = false;
let isSprinting = false;

// Velocity
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();

// Grappling hook
let isGrappling = false;
let grapplePoint = null;
let grappleLine = null;
let grappleDistance = 0;
let grappleMaxLength = 100;
let isMouseDown = false;

// Mouse movement
let euler = new THREE.Euler(0, 0, 0, 'YXZ');
let PI_2 = Math.PI / 2;

// Raycaster for grappling
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();

// Audio context for sound effects
let audioContext = null;

// Initialize game
function init() {
    // Scene (nighttime)
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a1a); // Dark blue/night sky
    scene.fog = new THREE.Fog(0x0a0a1a, 0, 500);

    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('game-container').appendChild(renderer.domElement);

    // Lighting (nighttime)
    const ambientLight = new THREE.AmbientLight(0x404080, 0.3); // Dim blue ambient
    scene.add(ambientLight);

    // Moonlight (directional light)
    const directionalLight = new THREE.DirectionalLight(0xaaaaff, 0.4);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    // Add some point lights for atmosphere
    const pointLight1 = new THREE.PointLight(0xffffaa, 0.5, 30);
    pointLight1.position.set(0, 20, 0);
    scene.add(pointLight1);

    // Ground (darker for night)
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x1a1a2e });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.name = 'ground';
    scene.add(ground);
    
    // Add stars to the sky
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.5 });
    const starsVertices = [];
    for (let i = 0; i < 1000; i++) {
        const x = (Math.random() - 0.5) * 1000;
        const y = Math.random() * 500 + 50;
        const z = (Math.random() - 0.5) * 1000;
        starsVertices.push(x, y, z);
    }
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    // Create buildings
    createBuildings();
    
    // Create bridge
    createBridge();

    // Create gun pickups
    createGunPickups();

    // Create werewolf
    createWerewolf();

    // Player (invisible, camera represents player)
    player = new THREE.Object3D();
    player.position.copy(camera.position);

    // Start screen
    document.getElementById('start-screen').addEventListener('click', startGame);

    // Connect to multiplayer server
    connectMultiplayer();

    // Event listeners
    setupEventListeners();

    // Start render loop
    animate();
}

function connectMultiplayer() {
    try {
        // Auto-detect server URL (works for both local and deployed)
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = window.location.hostname;
        
        // For localhost, use port 3000. For production, use same host/port as website
        let wsUrl;
        if (host === 'localhost' || host === '127.0.0.1') {
            wsUrl = 'ws://localhost:3000';
        } else {
            // Production: use same host, WebSocket on same port as HTTP
            wsUrl = `${protocol}//${host}${window.location.port ? ':' + window.location.port : ''}`;
        }
        
        socket = new WebSocket(wsUrl);

        socket.onopen = () => {
            console.log('Connected to multiplayer server');
        };

        socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            handleMultiplayerMessage(data);
        };

        socket.onerror = (error) => {
            console.log('Multiplayer server not available. Playing solo.');
        };

        socket.onclose = () => {
            console.log('Disconnected from multiplayer server');
        };
    } catch (error) {
        console.log('Multiplayer not available. Playing solo.');
    }
}

function handleMultiplayerMessage(data) {
    switch (data.type) {
        case 'playerId':
            myPlayerId = data.id;
            break;

        case 'playerJoined':
            createOtherPlayer(data.player);
            break;

        case 'playerUpdate':
            updateOtherPlayer(data.playerId, data.position, data.rotation);
            break;

        case 'playerAction':
            handleOtherPlayerAction(data.playerId, data.action, data.data);
            break;

        case 'playerState':
            updateOtherPlayerState(data.playerId, data.hasGun, data.ammo);
            break;

        case 'playerLeft':
            removeOtherPlayer(data.playerId);
            break;
    }
}

function createOtherPlayer(playerData) {
    if (otherPlayers.has(playerData.id)) return;

    const playerGroup = new THREE.Group();
    
    // Player body (simple box)
    const bodyGeometry = new THREE.BoxGeometry(0.6, 1.2, 0.4);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x4a90e2 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.6;
    playerGroup.add(body);

    // Player head
    const headGeometry = new THREE.SphereGeometry(0.25, 8, 8);
    const headMaterial = new THREE.MeshLambertMaterial({ color: 0xffdbac });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.5;
    playerGroup.add(head);

    playerGroup.position.set(
        playerData.position.x,
        playerData.position.y,
        playerData.position.z
    );
    playerGroup.userData.playerId = playerData.id;

    scene.add(playerGroup);
    otherPlayers.set(playerData.id, {
        id: playerData.id,
        mesh: playerGroup,
        position: playerData.position,
        rotation: playerData.rotation,
        hasGun: playerData.hasGun,
        ammo: playerData.ammo
    });
    playerMeshes.set(playerData.id, playerGroup);
}

function updateOtherPlayer(playerId, position, rotation) {
    const player = otherPlayers.get(playerId);
    if (!player) return;

    player.position = position;
    player.rotation = rotation;
    
    const mesh = playerMeshes.get(playerId);
    if (mesh) {
        mesh.position.set(position.x, position.y, position.z);
        mesh.rotation.set(rotation.x, rotation.y, rotation.z);
    }
}

function updateOtherPlayerState(playerId, hasGun, ammo) {
    const player = otherPlayers.get(playerId);
    if (player) {
        player.hasGun = hasGun;
        player.ammo = ammo;
    }
}

function handleOtherPlayerAction(playerId, action, actionData) {
    const player = otherPlayers.get(playerId);
    if (!player) return;

    switch (action) {
        case 'shoot':
            // Create bullet from other player
            const bulletGeometry = new THREE.SphereGeometry(0.1, 8, 8);
            const bulletMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
            const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
            bullet.position.set(actionData.x, actionData.y, actionData.z);
            bullet.userData.velocity = new THREE.Vector3(
                actionData.velX,
                actionData.velY,
                actionData.velZ
            );
            bullet.userData.isOtherPlayerBullet = true;
            scene.add(bullet);
            bullets.push(bullet);
            break;
    }
}

function removeOtherPlayer(playerId) {
    const player = otherPlayers.get(playerId);
    if (player && player.mesh) {
        scene.remove(player.mesh);
    }
    otherPlayers.delete(playerId);
    playerMeshes.delete(playerId);
}

function sendPositionUpdate() {
    if (!socket || socket.readyState !== WebSocket.OPEN || !myPlayerId) return;

    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.setFromQuaternion(camera.quaternion);

    socket.send(JSON.stringify({
        type: 'updatePosition',
        position: {
            x: camera.position.x,
            y: camera.position.y,
            z: camera.position.z
        },
        rotation: {
            x: euler.x,
            y: euler.y,
            z: euler.z
        }
    }));
}

function sendPlayerAction(action, data) {
    if (!socket || socket.readyState !== WebSocket.OPEN || !myPlayerId) return;

    socket.send(JSON.stringify({
        type: 'playerAction',
        action: action,
        data: data
    }));
}

function sendPlayerState() {
    if (!socket || socket.readyState !== WebSocket.OPEN || !myPlayerId) return;

    socket.send(JSON.stringify({
        type: 'playerState',
        hasGun: gameState.hasGun,
        ammo: gameState.ammo
    }));
}

function createBuildings() {
    const buildingPositions = [
        [20, 0, 20], [-20, 0, 20], [20, 0, -20], [-20, 0, -20],
        [0, 0, 30], [0, 0, -30], [30, 0, 0], [-30, 0, 0],
        [15, 0, 15], [-15, 0, 15], [15, 0, -15], [-15, 0, -15],
        [25, 0, 10], [-25, 0, 10], [10, 0, 25], [-10, 0, 25]
    ];

    buildingPositions.forEach((pos, index) => {
        const height = 10 + Math.random() * 20;
        const width = 3 + Math.random() * 4;
        const depth = 3 + Math.random() * 4;
        
        const buildingGeometry = new THREE.BoxGeometry(width, height, depth);
        const buildingMaterial = new THREE.MeshLambertMaterial({ 
            color: new THREE.Color().setHSL(0.1, 0.3, 0.2 + Math.random() * 0.2) // Darker for night
        });
        const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
        
        building.position.set(pos[0], pos[1] + height / 2, pos[2]);
        building.castShadow = true;
        building.receiveShadow = true;
        building.userData.isBuilding = true;
        building.userData.width = width;
        building.userData.height = height;
        building.userData.depth = depth;
        
        // Add windows to building faces
        addWindowsToBuilding(building, width, height, depth, pos);
        
        // Add pole on top of building
        const poleHeight = 2 + Math.random() * 3;
        const poleGeometry = new THREE.CylinderGeometry(0.1, 0.1, poleHeight, 8);
        const poleMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
        const pole = new THREE.Mesh(poleGeometry, poleMaterial);
        
        // Building top is at: building center Y + building height / 2
        const buildingTopY = pos[1] + height / 2 + height / 2; // pos[1] + height
        // Pole bottom should be at building top, pole center is poleHeight/2 above that
        const poleCenterY = buildingTopY + poleHeight / 2;
        const poleTopY = buildingTopY + poleHeight;
        
        pole.position.set(pos[0], poleCenterY, pos[2]);
        pole.castShadow = true;
        pole.userData.isPole = true;
        pole.userData.buildingHeight = height;
        pole.userData.roofY = poleTopY + 0.5; // Roof position (top of pole + small offset)
        pole.userData.buildingX = pos[0];
        pole.userData.buildingZ = pos[2];
        pole.userData.buildingTopY = buildingTopY; // Store building top for roof collision
        scene.add(pole);
        poles.push(pole);
        
        // Add light on top of pole
        const poleLight = new THREE.PointLight(0xffffaa, 1, 10);
        poleLight.position.set(pos[0], poleTopY, pos[2]);
        scene.add(poleLight);
        
        scene.add(building);
        buildings.push(building);
    });
}

function addWindowsToBuilding(building, width, height, depth, pos) {
    const windowSize = 0.4;
    const windowSpacing = 0.6;
    const windowMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffffaa, 
        emissive: 0xffffaa,
        emissiveIntensity: 0.5
    });
    
    // Add windows to front and back faces
    const windowsPerRow = Math.floor(width / windowSpacing);
    const rows = Math.floor(height / windowSpacing);
    
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < windowsPerRow; col++) {
            // Randomly decide if window should be lit (70% chance)
            if (Math.random() > 0.3) {
                const windowGeometry = new THREE.PlaneGeometry(windowSize, windowSize);
                const window = new THREE.Mesh(windowGeometry, windowMaterial);
                
                // Front face windows
                const xOffset = (col - windowsPerRow / 2) * windowSpacing + windowSpacing / 2;
                const yOffset = (row - rows / 2) * windowSpacing + windowSpacing / 2;
                window.position.set(
                    pos[0] + xOffset,
                    pos[1] + yOffset,
                    pos[2] + depth / 2 + 0.01
                );
                window.rotation.x = 0;
                scene.add(window);
                
                // Back face windows
                const backWindow = new THREE.Mesh(windowGeometry, windowMaterial);
                backWindow.position.set(
                    pos[0] + xOffset,
                    pos[1] + yOffset,
                    pos[2] - depth / 2 - 0.01
                );
                backWindow.rotation.x = 0;
                scene.add(backWindow);
            }
        }
    }
    
    // Add windows to side faces
    const windowsPerSideRow = Math.floor(depth / windowSpacing);
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < windowsPerSideRow; col++) {
            if (Math.random() > 0.3) {
                const windowGeometry = new THREE.PlaneGeometry(windowSize, windowSize);
                const window = new THREE.Mesh(windowGeometry, windowMaterial);
                
                // Left side windows
                const zOffset = (col - windowsPerSideRow / 2) * windowSpacing + windowSpacing / 2;
                const yOffset = (row - rows / 2) * windowSpacing + windowSpacing / 2;
                window.position.set(
                    pos[0] - width / 2 - 0.01,
                    pos[1] + yOffset,
                    pos[2] + zOffset
                );
                window.rotation.y = Math.PI / 2;
                scene.add(window);
                
                // Right side windows
                const rightWindow = new THREE.Mesh(windowGeometry, windowMaterial);
                rightWindow.position.set(
                    pos[0] + width / 2 + 0.01,
                    pos[1] + yOffset,
                    pos[2] + zOffset
                );
                rightWindow.rotation.y = -Math.PI / 2;
                scene.add(rightWindow);
            }
        }
    }
}

function createBridge() {
    const bridgeGroup = new THREE.Group();
    const bridgeLength = 80;
    const bridgeWidth = 8;
    const bridgeHeight = 15;
    
    // Bridge deck
    const deckGeometry = new THREE.BoxGeometry(bridgeWidth, 1, bridgeLength);
    const deckMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
    const deck = new THREE.Mesh(deckGeometry, deckMaterial);
    deck.position.set(0, bridgeHeight, 0);
    deck.castShadow = true;
    deck.receiveShadow = true;
    bridgeGroup.add(deck);
    
    // Bridge supports (towers)
    const towerHeight = 25;
    const towerGeometry = new THREE.BoxGeometry(2, towerHeight, 2);
    const towerMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
    
    const leftTower = new THREE.Mesh(towerGeometry, towerMaterial);
    leftTower.position.set(-bridgeWidth / 2 - 1, bridgeHeight + towerHeight / 2, 0);
    leftTower.castShadow = true;
    bridgeGroup.add(leftTower);
    
    const rightTower = new THREE.Mesh(towerGeometry, towerMaterial);
    rightTower.position.set(bridgeWidth / 2 + 1, bridgeHeight + towerHeight / 2, 0);
    rightTower.castShadow = true;
    bridgeGroup.add(rightTower);
    
    // Suspension cables
    const cableMaterial = new THREE.LineBasicMaterial({ color: 0x888888 });
    const cablePoints = [];
    for (let i = 0; i <= 20; i++) {
        const z = -bridgeLength / 2 + (bridgeLength / 20) * i;
        const y = bridgeHeight + towerHeight - Math.abs(z) * 0.1;
        cablePoints.push(new THREE.Vector3(-bridgeWidth / 2 - 1, y, z));
    }
    const cableGeometry = new THREE.BufferGeometry().setFromPoints(cablePoints);
    const leftCable = new THREE.Line(cableGeometry, cableMaterial);
    bridgeGroup.add(leftCable);
    
    const rightCablePoints = cablePoints.map(p => new THREE.Vector3(bridgeWidth / 2 + 1, p.y, p.z));
    const rightCableGeometry = new THREE.BufferGeometry().setFromPoints(rightCablePoints);
    const rightCable = new THREE.Line(rightCableGeometry, cableMaterial);
    bridgeGroup.add(rightCable);
    
    // Vertical cables
    for (let i = 0; i <= 20; i++) {
        const z = -bridgeLength / 2 + (bridgeLength / 20) * i;
        const cableY = bridgeHeight + towerHeight - Math.abs(z) * 0.1;
        const vCableGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-bridgeWidth / 2 - 1, cableY, z),
            new THREE.Vector3(-bridgeWidth / 2, bridgeHeight + 0.5, z)
        ]);
        const vCable = new THREE.Line(vCableGeometry, cableMaterial);
        bridgeGroup.add(vCable);
        
        const vCableGeometry2 = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(bridgeWidth / 2 + 1, cableY, z),
            new THREE.Vector3(bridgeWidth / 2, bridgeHeight + 0.5, z)
        ]);
        const vCable2 = new THREE.Line(vCableGeometry2, cableMaterial);
        bridgeGroup.add(vCable2);
    }
    
    scene.add(bridgeGroup);
}

function createGunPickups() {
    const pickupPositions = [
        [10, 0, 10], [-10, 0, 10], [10, 0, -10], [-10, 0, -10],
        [5, 0, 5], [-5, 0, 5], [5, 0, -5], [-5, 0, -5],
        [15, 0, 0], [-15, 0, 0], [0, 0, 15], [0, 0, -15]
    ];
    
    pickupPositions.forEach(pos => {
        const gunGroup = new THREE.Group();
        
        // Gun body
        const bodyGeometry = new THREE.BoxGeometry(0.3, 0.1, 0.8);
        const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.1;
        gunGroup.add(body);
        
        // Gun barrel
        const barrelGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8);
        const barrelMaterial = new THREE.MeshLambertMaterial({ color: 0x222222 });
        const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
        barrel.rotation.z = Math.PI / 2;
        barrel.position.set(0, 0.1, 0.4);
        gunGroup.add(barrel);
        
        // Glow effect
        const glowGeometry = new THREE.SphereGeometry(0.2, 8, 8);
        const glowMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x00ff00, 
            emissive: 0x00ff00,
            transparent: true,
            opacity: 0.5
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.y = 0.3;
        gunGroup.add(glow);
        
        gunGroup.position.set(pos[0], 1.5, pos[2]);
        gunGroup.userData.isGunPickup = true;
        gunGroup.userData.rotationSpeed = 0.02;
        gunGroup.userData.bobSpeed = 0.05;
        gunGroup.userData.bobOffset = Math.random() * Math.PI * 2;
        
        scene.add(gunGroup);
        gunPickups.push(gunGroup);
    });
}

function updateGunPickups() {
    gunPickups.forEach((pickup, index) => {
        // Rotate and bob animation
        pickup.rotation.y += pickup.userData.rotationSpeed;
        pickup.position.y = 1.5 + Math.sin(Date.now() * pickup.userData.bobSpeed + pickup.userData.bobOffset) * 0.2;
        
        // Check if player is near
        const distance = camera.position.distanceTo(pickup.position);
        if (distance < 1.5 && !gameState.hasGun) {
            // Pick up gun
            gameState.hasGun = true;
            gameState.ammo = 30;
            scene.remove(pickup);
            gunPickups.splice(index, 1);
            updateHUD();
        }
    });
}

function shoot() {
    if (!gameState.hasGun || gameState.ammo <= 0) return;
    
    const now = Date.now();
    if (now - lastShotTime < shootCooldown) return;
    lastShotTime = now;
    
    gameState.ammo--;
    updateHUD();
    sendPlayerState();
    
    // Create bullet
    const bulletGeometry = new THREE.SphereGeometry(0.1, 8, 8);
    const bulletMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
    
    bullet.position.copy(camera.position);
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyQuaternion(camera.quaternion);
    const velocity = direction.multiplyScalar(50);
    bullet.userData.velocity = velocity;
    
    scene.add(bullet);
    bullets.push(bullet);
    
    // Send shooting action to other players
    sendPlayerAction('shoot', {
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
        velX: velocity.x,
        velY: velocity.y,
        velZ: velocity.z
    });
    
    // Muzzle flash
    const flash = document.createElement('div');
    flash.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 100px;
        height: 100px;
        background: radial-gradient(circle, rgba(255,255,0,0.8) 0%, transparent 70%);
        pointer-events: none;
        z-index: 150;
        animation: flash 0.1s;
    `;
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 100);
}

function updateBullets() {
    bullets.forEach((bullet, index) => {
        bullet.position.add(bullet.userData.velocity.clone().multiplyScalar(0.016));
        
        // Remove if too far
        if (bullet.position.distanceTo(camera.position) > 200) {
            scene.remove(bullet);
            bullets.splice(index, 1);
            return;
        }
        
        // Check collision with werewolf
        if (werewolf) {
            const distance = bullet.position.distanceTo(werewolf.position);
            if (distance < 1.5) {
                scene.remove(bullet);
                bullets.splice(index, 1);
                // Damage werewolf or slow it down
                werewolf.userData.speed = Math.max(2, werewolf.userData.speed - 0.5);
            }
        }
    });
}

function createWerewolf() {
    // Create werewolf group
    werewolf = new THREE.Group();
    
    // Body (brown/fur colored with fur texture effect)
    const bodyGeometry = new THREE.BoxGeometry(1.5, 2, 1);
    const bodyMaterial = new THREE.MeshLambertMaterial({ 
        color: 0x8B4513,
        roughness: 0.9, // Makes it look more furry
        metalness: 0.1
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    werewolf.add(body);
    
    // Add fur spikes/hair on body
    for (let i = 0; i < 20; i++) {
        const furGeometry = new THREE.ConeGeometry(0.05, 0.15, 4);
        const furMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
        const fur = new THREE.Mesh(furGeometry, furMaterial);
        fur.position.set(
            (Math.random() - 0.5) * 1.5,
            (Math.random() - 0.5) * 2 + 1,
            (Math.random() - 0.5) * 1
        );
        fur.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        werewolf.add(fur);
    }
    
    // Head
    const headGeometry = new THREE.SphereGeometry(0.8, 16, 16);
    const headMaterial = new THREE.MeshLambertMaterial({ 
        color: 0x654321,
        roughness: 0.9
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.set(0, 2.5, 0);
    head.castShadow = true;
    werewolf.add(head);
    
    // Add fur on head
    for (let i = 0; i < 15; i++) {
        const furGeometry = new THREE.ConeGeometry(0.04, 0.12, 4);
        const furMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
        const fur = new THREE.Mesh(furGeometry, furMaterial);
        const angle = (i / 15) * Math.PI * 2;
        const radius = 0.7 + Math.random() * 0.2;
        fur.position.set(
            Math.cos(angle) * radius,
            2.5 + (Math.random() - 0.5) * 0.5,
            Math.sin(angle) * radius
        );
        fur.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        werewolf.add(fur);
    }
    
    // Snout
    const snoutGeometry = new THREE.BoxGeometry(0.6, 0.4, 0.8);
    const snoutMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
    const snout = new THREE.Mesh(snoutGeometry, snoutMaterial);
    snout.position.set(0, 2.3, 0.6);
    werewolf.add(snout);
    
    // Teeth (sharp fangs)
    const toothGeometry = new THREE.ConeGeometry(0.08, 0.3, 6);
    const toothMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
    
    // Upper teeth
    const upperLeftTooth = new THREE.Mesh(toothGeometry, toothMaterial);
    upperLeftTooth.position.set(-0.2, 2.45, 1.0);
    upperLeftTooth.rotation.x = -0.3;
    werewolf.add(upperLeftTooth);
    
    const upperRightTooth = new THREE.Mesh(toothGeometry, toothMaterial);
    upperRightTooth.position.set(0.2, 2.45, 1.0);
    upperRightTooth.rotation.x = -0.3;
    werewolf.add(upperRightTooth);
    
    // Lower teeth
    const lowerLeftTooth = new THREE.Mesh(toothGeometry, toothMaterial);
    lowerLeftTooth.position.set(-0.2, 2.15, 1.0);
    lowerLeftTooth.rotation.x = 0.3;
    werewolf.add(lowerLeftTooth);
    
    const lowerRightTooth = new THREE.Mesh(toothGeometry, toothMaterial);
    lowerRightTooth.position.set(0.2, 2.15, 1.0);
    lowerRightTooth.rotation.x = 0.3;
    werewolf.add(lowerRightTooth);
    
    // Enhanced red glowing eyes with light
    const eyeGeometry = new THREE.SphereGeometry(0.18, 8, 8);
    const eyeMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xff0000, 
        emissive: 0xff0000,
        emissiveIntensity: 2.0
    });
    
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.3, 2.6, 0.5);
    werewolf.add(leftEye);
    
    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.3, 2.6, 0.5);
    werewolf.add(rightEye);
    
    // Add point lights for glowing eyes
    const leftEyeLight = new THREE.PointLight(0xff0000, 2, 5);
    leftEyeLight.position.set(-0.3, 2.6, 0.5);
    werewolf.add(leftEyeLight);
    
    const rightEyeLight = new THREE.PointLight(0xff0000, 2, 5);
    rightEyeLight.position.set(0.3, 2.6, 0.5);
    werewolf.add(rightEyeLight);
    
    // Front legs
    const legGeometry = new THREE.BoxGeometry(0.3, 1.5, 0.3);
    const legMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    
    const frontLeftLeg = new THREE.Mesh(legGeometry, legMaterial);
    frontLeftLeg.position.set(-0.6, 0.5, 0.5);
    frontLeftLeg.castShadow = true;
    werewolf.add(frontLeftLeg);
    
    const frontRightLeg = new THREE.Mesh(legGeometry, legMaterial);
    frontRightLeg.position.set(0.6, 0.5, 0.5);
    frontRightLeg.castShadow = true;
    werewolf.add(frontRightLeg);
    
    // Back legs
    const backLeftLeg = new THREE.Mesh(legGeometry, legMaterial);
    backLeftLeg.position.set(-0.6, 0.5, -0.5);
    backLeftLeg.castShadow = true;
    werewolf.add(backLeftLeg);
    
    const backRightLeg = new THREE.Mesh(legGeometry, legMaterial);
    backRightLeg.position.set(0.6, 0.5, -0.5);
    backRightLeg.castShadow = true;
    werewolf.add(backRightLeg);
    
    // Position werewolf away from player
    werewolf.position.set(-20, 1, -20);
    werewolf.userData.speed = 4; // Chase speed (slowed down)
    werewolf.userData.animationTime = 0;
    werewolf.userData.lastGrowlTime = 0;
    werewolf.userData.growlInterval = 2 + Math.random() * 3; // Growl every 2-5 seconds
    
    scene.add(werewolf);
}

function setupEventListeners() {
    // Keyboard
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    // Mouse
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('click', onMouseClick);

    // Pointer lock
    document.addEventListener('pointerlockchange', onPointerLockChange);
}

function onKeyDown(event) {
    if (!gameState.gameActive) return;

    switch (event.code) {
        case 'KeyW': moveForward = true; break;
        case 'KeyS': moveBackward = true; break;
        case 'KeyA': moveLeft = true; break;
        case 'KeyD': moveRight = true; break;
        case 'Space': if (canJump) { velocity.y += 10; canJump = false; } break;
        case 'ShiftLeft': isSprinting = true; break;
    }
}

function onKeyUp(event) {
    switch (event.code) {
        case 'KeyW': moveForward = false; break;
        case 'KeyS': moveBackward = false; break;
        case 'KeyA': moveLeft = false; break;
        case 'KeyD': moveRight = false; break;
        case 'ShiftLeft': isSprinting = false; break;
    }
}

function onMouseMove(event) {
    if (!gameState.gameActive || document.pointerLockElement !== renderer.domElement) return;

    const movementX = event.movementX || 0;
    const movementY = event.movementY || 0;

    euler.setFromQuaternion(camera.quaternion);
    euler.y -= movementX * 0.002;
    euler.x -= movementY * 0.002;

    if (euler.x > PI_2) euler.x = PI_2;
    if (euler.x < -PI_2) euler.x = -PI_2;
    euler.z = 0;

    camera.quaternion.setFromEuler(euler);
}

function onMouseDown(event) {
    if (!gameState.gameActive) return;

    if (document.pointerLockElement !== renderer.domElement) {
        renderer.domElement.requestPointerLock();
        return;
    }

    if (event.button === 0) { // Left click
        isMouseDown = true;
        startGrapple();
    }
}

function onMouseUp(event) {
    if (event.button === 0) { // Left click
        isMouseDown = false;
        releaseGrapple();
    }
}

function onMouseClick(event) {
    if (!gameState.gameActive) return;
    
    if (document.pointerLockElement !== renderer.domElement) {
        renderer.domElement.requestPointerLock();
        return;
    }
    
    // If has gun, shoot; otherwise try to grapple
    if (gameState.hasGun) {
        shoot();
    } else {
        startGrapple();
    }
}

function onPointerLockChange() {
    if (document.pointerLockElement === renderer.domElement) {
        document.getElementById('crosshair').style.display = 'block';
    } else {
        document.getElementById('crosshair').style.display = 'none';
    }
}

function playGrappleSound() {
    // Initialize audio context if needed
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    // Create Spider-Man grapple sound effect (whoosh/zip sound)
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Create a whoosh sound - frequency sweep from high to low
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.3);
    
    // Envelope for the sound
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

function startGrapple() {
    if (isGrappling || !gameState.gameActive) return;

    // Raycast forward from camera
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    
    // Check for poles first (prioritize poles for rooftop access)
    const poleIntersects = raycaster.intersectObjects(poles);
    const buildingIntersects = raycaster.intersectObjects(buildings);
    
    let intersects = poleIntersects.length > 0 ? poleIntersects : buildingIntersects;

    if (intersects.length > 0) {
        const hitObject = intersects[0].object;
        let hitPoint = intersects[0].point;
        
        // If hitting a pole, grapple to the top of the pole (rooftop level)
        if (hitObject.userData.isPole) {
            hitPoint = new THREE.Vector3(
                hitObject.userData.buildingX,
                hitObject.userData.roofY,
                hitObject.userData.buildingZ
            );
        }
        
        const distance = camera.position.distanceTo(hitPoint);

        if (distance <= grappleMaxLength) {
            isGrappling = true;
            grapplePoint = hitPoint.clone();
            grappleDistance = distance;
            gameState.grapples++;

            // Play Spider-Man grapple sound
            playGrappleSound();

            // Create grapple line
            createGrappleLine();

            // Update crosshair
            document.getElementById('crosshair').classList.add('grappling');
        }
    }
}

function releaseGrapple() {
    if (isGrappling) {
        isGrappling = false;
        grapplePoint = null;
        grappleDistance = 0;

        // Remove grapple line
        if (grappleLine) {
            scene.remove(grappleLine);
            grappleLine = null;
        }

        // Update crosshair
        document.getElementById('crosshair').classList.remove('grappling');
    }
}

function createGrappleLine() {
    if (grappleLine) {
        scene.remove(grappleLine);
    }

    const geometry = new THREE.BufferGeometry();
    const material = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 3 });
    
    const points = [
        camera.position.clone(),
        grapplePoint.clone()
    ];
    
    geometry.setFromPoints(points);
    grappleLine = new THREE.Line(geometry, material);
    scene.add(grappleLine);
}

function updateGrappleLine() {
    if (!isGrappling || !grappleLine) return;

    const geometry = grappleLine.geometry;
    const positions = geometry.attributes.position;
    
    positions.setXYZ(0, camera.position.x, camera.position.y, camera.position.z);
    positions.setXYZ(1, grapplePoint.x, grapplePoint.y, grapplePoint.z);
    positions.needsUpdate = true;
}

function updateGrappling() {
    if (!isGrappling || !grapplePoint) return;

    const currentDistance = camera.position.distanceTo(grapplePoint);
    const direction = new THREE.Vector3();
    direction.subVectors(grapplePoint, camera.position);
    direction.normalize();

    // Pull player towards grapple point
    const pullSpeed = 30; // Speed at which you fly towards the point
    const pullForce = direction.multiplyScalar(pullSpeed * 0.016);
    
    // Add pull force to velocity
    velocity.add(pullForce);
    
    // Reduce gravity effect while grappling
    velocity.y -= 2.0 * 0.016; // Reduced gravity
    
    // If very close to grapple point (rooftop), stop grappling and land on roof
    if (currentDistance < 1.0) {
        // Land on rooftop
        camera.position.y = grapplePoint.y;
        releaseGrapple();
        velocity.y = 0; // Stop vertical movement
    }

    // Update grapple line
    updateGrappleLine();
}

function updatePlayer() {
    if (!gameState.gameActive) return;

    // Apply gravity (increased for faster falling)
    if (!isGrappling) {
        velocity.y -= 25.0 * 0.016; // Increased gravity for faster falling
    }

    // Movement
    direction.z = Number(moveForward) - Number(moveBackward);
    direction.x = Number(moveRight) - Number(moveLeft);
    direction.normalize();

    const speed = isSprinting ? 8 : 5;
    
    if (moveForward || moveBackward) {
        velocity.z -= direction.z * speed * 0.016;
    }
    if (moveLeft || moveRight) {
        velocity.x -= direction.x * speed * 0.016;
    }

    // Apply rotation
    direction.applyQuaternion(camera.quaternion);
    direction.y = 0;
    direction.normalize();

    // Store old position for collision detection
    const oldPosition = camera.position.clone();
    
    // Move player
    camera.position.add(velocity.clone().multiplyScalar(0.016));

    // Check building collisions
    const playerRadius = 0.5;
    let collided = false;
    let onRoof = false;
    let roofY = null;
    
    buildings.forEach(building => {
        const buildingPos = building.position;
        const buildingWidth = building.userData.width;
        const buildingHeight = building.userData.height;
        const buildingDepth = building.userData.depth;
        const buildingTopY = buildingPos.y + buildingHeight / 2;
        
        // Check if player is colliding with building sides
        const minX = buildingPos.x - buildingWidth / 2 - playerRadius;
        const maxX = buildingPos.x + buildingWidth / 2 + playerRadius;
        const minZ = buildingPos.z - buildingDepth / 2 - playerRadius;
        const maxZ = buildingPos.z + buildingDepth / 2 + playerRadius;
        const minY = buildingPos.y - buildingHeight / 2;
        const maxY = buildingPos.y + buildingHeight / 2;
        
        // Check if player is horizontally over the building
        const isOverBuilding = camera.position.x > (buildingPos.x - buildingWidth / 2 - playerRadius) &&
                               camera.position.x < (buildingPos.x + buildingWidth / 2 + playerRadius) &&
                               camera.position.z > (buildingPos.z - buildingDepth / 2 - playerRadius) &&
                               camera.position.z < (buildingPos.z + buildingDepth / 2 + playerRadius);
        
        // Check if player is standing on the roof (within small range of building top)
        if (isOverBuilding && camera.position.y >= buildingTopY - 0.2 && camera.position.y <= buildingTopY + 2) {
            onRoof = true;
            roofY = buildingTopY + 0.1; // Slight offset to stand on roof
        }
        
        // Collide with building sides and interior (but not roof)
        if (isOverBuilding && camera.position.y > minY && camera.position.y < maxY) {
            // Collision detected - push player back
            collided = true;
            camera.position.copy(oldPosition);
            
            // Stop horizontal velocity on collision
            velocity.x = 0;
            velocity.z = 0;
        }
    });
    
    // If standing on roof, keep player on roof level
    if (onRoof && roofY !== null && camera.position.y < roofY) {
        camera.position.y = roofY;
        velocity.y = 0;
        canJump = true;
    }
    
    // If collision occurred, restore old position
    if (collided) {
        camera.position.copy(oldPosition);
    }

    // Ground collision
    if (camera.position.y < 1.6) {
        velocity.y = 0;
        camera.position.y = 1.6;
        canJump = true;
    }

    // Friction
    velocity.x *= 0.9;
    velocity.z *= 0.9;
    if (!isGrappling) {
        velocity.y *= 0.95;
    }

    // Update grappling physics
    updateGrappling();

    // Update werewolf
    updateWerewolf();
    
    // Update gun pickups
    updateGunPickups();
    
    // Update bullets
    updateBullets();
    
    // Send position update to server (throttled)
    if (Date.now() % 5 === 0) { // Every ~5 frames
        sendPositionUpdate();
    }

    // Update stats
    updateStats();
    updateHUD();
}

function playGrowlSound() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    // Create growling sound effect
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Low frequency growl
    filter.type = 'lowpass';
    filter.frequency.value = 200;
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(80, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(60, audioContext.currentTime + 0.5);
    oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 1.0);
    
    // Envelope
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.0);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1.0);
}

function updateWerewolf() {
    if (!werewolf || !gameState.gameActive) return;

    // Move towards player
    const direction = new THREE.Vector3();
    direction.subVectors(camera.position, werewolf.position);
    const distance = direction.length();
    
    // Play growl sound periodically
    const currentTime = Date.now() / 1000;
    if (currentTime - werewolf.userData.lastGrowlTime > werewolf.userData.growlInterval) {
        playGrowlSound();
        werewolf.userData.lastGrowlTime = currentTime;
        werewolf.userData.growlInterval = 2 + Math.random() * 3; // Random interval
    }
    
    // Don't move if too close (prevent sticking)
    const minDistance = 3;
    if (distance < minDistance) {
        // Just look at player but don't move closer
        werewolf.lookAt(camera.position);
        // Keep on ground
        werewolf.position.y = 1;
        return;
    }
    
    direction.normalize();
    
    // Only move horizontally (keep on ground)
    direction.y = 0;
    direction.normalize();

    // Move werewolf towards player (slower speed)
    const moveSpeed = werewolf.userData.speed * 0.016;
    const moveVector = direction.multiplyScalar(moveSpeed);
    werewolf.position.add(moveVector);

    // Always keep werewolf on ground
    werewolf.position.y = 1;

    // Make werewolf look at player
    const lookAtPosition = camera.position.clone();
    lookAtPosition.y = werewolf.position.y; // Look at player's horizontal position
    werewolf.lookAt(lookAtPosition);
    
    // Animate red eyes (pulsing glow)
    const eyePulse = Math.sin(werewolf.userData.animationTime * 2) * 0.5 + 1.5;
    const children = werewolf.children;
    // Find eye lights and update intensity
    children.forEach(child => {
        if (child instanceof THREE.PointLight && child.color.getHex() === 0xff0000) {
            child.intensity = eyePulse;
        }
    });
    
    // Rotate body slightly for running animation
    werewolf.userData.animationTime += 0.1;
    // Animate legs (simple bobbing)
    if (children.length > 4) {
        // Find leg meshes (they're after body, head, snout, teeth, eyes, lights)
        let legIndex = 0;
        children.forEach((child, index) => {
            if (child.geometry && child.geometry.type === 'BoxGeometry' && child.position.y < 1.5 && child.position.y > 0) {
                if (legIndex === 0) child.rotation.x = Math.sin(werewolf.userData.animationTime) * 0.3;
                if (legIndex === 1) child.rotation.x = -Math.sin(werewolf.userData.animationTime) * 0.3;
                if (legIndex === 2) child.rotation.x = -Math.sin(werewolf.userData.animationTime) * 0.3;
                if (legIndex === 3) child.rotation.x = Math.sin(werewolf.userData.animationTime) * 0.3;
                legIndex++;
            }
        });
    }

    // Check if werewolf caught player
    if (distance < 2) {
        // Player caught! Could add game over or damage here
        console.log('Werewolf caught you!');
    }
}

function updateStats() {
    const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y + velocity.z * velocity.z);
    document.getElementById('speed-text').textContent = Math.floor(speed);
    document.getElementById('grapples-text').textContent = gameState.grapples;
    
    if (gameState.startPosition) {
        const distance = camera.position.distanceTo(gameState.startPosition);
        document.getElementById('distance-text').textContent = Math.floor(distance) + 'm';
    }
}

function updateHUD() {
    document.getElementById('gun-text').textContent = gameState.hasGun ? 'Equipped' : 'None';
    document.getElementById('ammo-text').textContent = gameState.hasGun ? gameState.ammo : '0';
}

function startGame() {
    document.getElementById('start-screen').classList.add('hidden');
    gameState.gameActive = true;
    gameState.startPosition = camera.position.clone();
    renderer.domElement.requestPointerLock();
}

function animate() {
    requestAnimationFrame(animate);

    if (gameState.gameActive) {
        updatePlayer();
    }

    renderer.render(scene, camera);
}

// Initialize on load
window.addEventListener('load', init);
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
