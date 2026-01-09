/**
 * AIQNex Quantum & AI Hunt
 * =========================
 * Navigate the tech dungeon, collect AI/Quantum knowledge treasures!
 */

// AI/Quantum Concepts for treasures
const AI_CONCEPTS = [
    { name: "LLM", title: "Large Language Model", desc: "AI models trained on vast text data to understand and generate human-like text. Powers ChatGPT, Claude, and more!" },
    { name: "MCP", title: "Model Context Protocol", desc: "A standard for connecting AI assistants to external data sources and tools securely." },
    { name: "A2A", title: "Agent-to-Agent", desc: "Protocol enabling AI agents to communicate and collaborate with each other autonomously." },
    { name: "RAG", title: "Retrieval Augmented Generation", desc: "Combines LLMs with external knowledge retrieval for more accurate, up-to-date responses." },
    { name: "QUBIT", title: "Quantum Bit", desc: "The basic unit of quantum information, can exist in superposition of 0 and 1 simultaneously!" },
    { name: "TOOLS", title: "AI Tool Use", desc: "LLMs can call external tools like calculators, APIs, and databases to extend their capabilities." },
    { name: "AGENT", title: "AI Agent", desc: "Autonomous AI that can plan, reason, and take actions to accomplish complex goals." },
    { name: "EMBED", title: "Embeddings", desc: "Converting text/images into numerical vectors for semantic search and similarity matching." },
    { name: "GROVER", title: "Grover's Algorithm", desc: "Quantum search algorithm providing quadratic speedup for searching unsorted databases." },
    { name: "PROMPT", title: "Prompt Engineering", desc: "The art of crafting effective instructions to get optimal responses from AI models." },
    { name: "CHAIN", title: "Chain of Thought", desc: "Technique where AI shows step-by-step reasoning to solve complex problems accurately." },
    { name: "SHOR", title: "Shor's Algorithm", desc: "Quantum algorithm for integer factorization - could break RSA encryption!" }
];

const GAME_CONFIG = {
    tileSize: 32,
    playerSpeed: 180,
    playerScale: 0.08,
    ghostScale: 0.12,
    treasureScale: 0.15,
    playerMaxHealth: 100,
    ghostDamage: 15,
    damageCooldown: 1000,
    maxLives: 3
};

const LEVELS = [
    { name: "The Quantum Lab", mapWidth: 50, mapHeight: 40, ghostSpeed: 55, ghostCount: 6, treasureCount: 6 },
    { name: "The AI Nexus", mapWidth: 60, mapHeight: 50, ghostSpeed: 80, ghostCount: 12, treasureCount: 12 }
];

// Sound Manager using Web Audio API
class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    play(type) {
        if (!this.enabled || !this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        switch (type) {
            case 'collect':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523, this.ctx.currentTime);
                osc.frequency.setValueAtTime(659, this.ctx.currentTime + 0.1);
                osc.frequency.setValueAtTime(784, this.ctx.currentTime + 0.2);
                gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
                gain.gain.exponentialDecayTo && gain.gain.exponentialDecayTo(0.01, this.ctx.currentTime + 0.4);
                osc.start(this.ctx.currentTime);
                osc.stop(this.ctx.currentTime + 0.4);
                break;
            case 'hit':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(200, this.ctx.currentTime);
                osc.frequency.setValueAtTime(100, this.ctx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
                gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.2);
                osc.start(this.ctx.currentTime);
                osc.stop(this.ctx.currentTime + 0.2);
                break;
            case 'ghost':
                // Spooky wavering ghost moan
                osc.type = 'sine';
                const now = this.ctx.currentTime;
                osc.frequency.setValueAtTime(180, now);
                osc.frequency.linearRampToValueAtTime(220, now + 0.15);
                osc.frequency.linearRampToValueAtTime(160, now + 0.3);
                osc.frequency.linearRampToValueAtTime(200, now + 0.5);
                osc.frequency.linearRampToValueAtTime(140, now + 0.8);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.linearRampToValueAtTime(0.08, now + 0.4);
                gain.gain.linearRampToValueAtTime(0, now + 0.9);
                osc.start(now);
                osc.stop(now + 0.9);
                break;
            case 'levelup':
                osc.type = 'sine';
                [523, 659, 784, 1047].forEach((freq, i) => {
                    osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.15);
                });
                gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
                gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.8);
                osc.start(this.ctx.currentTime);
                osc.stop(this.ctx.currentTime + 0.8);
                break;
            case 'gameover':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(400, this.ctx.currentTime);
                osc.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.5);
                gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
                gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.6);
                osc.start(this.ctx.currentTime);
                osc.stop(this.ctx.currentTime + 0.6);
                break;
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

const soundManager = new SoundManager();

// Ghost Class
class Ghost extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, speed) {
        super(scene, x, y, 'ghost');
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setScale(GAME_CONFIG.ghostScale);
        this.setAlpha(0.9);
        this.speed = speed + Phaser.Math.Between(-15, 25);
        this.player = null;
        this.body.setSize(this.width * 0.4, this.height * 0.4);
        this.body.setOffset(this.width * 0.3, this.height * 0.3);
        this.ghostSoundTimer = 0;

        scene.tweens.add({
            targets: this,
            y: y - 8,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    setTarget(player) { this.player = player; }

    update(time, delta) {
        if (!this.player) return;
        const dx = this.player.x - this.x;
        const dy = this.player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 10) {
            this.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
        }

        // Ghost sound when close
        this.ghostSoundTimer += delta;
        if (dist < 150 && this.ghostSoundTimer > 3000) {
            soundManager.play('ghost');
            this.ghostSoundTimer = 0;
        }
    }
}

// Treasure Class with concept
class Treasure extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, concept) {
        super(scene, x, y, 'treasure');
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setScale(GAME_CONFIG.treasureScale);
        this.collected = false;
        this.concept = concept;

        scene.tweens.add({
            targets: this,
            scale: GAME_CONFIG.treasureScale + 0.02,
            alpha: 0.8,
            duration: 800,
            yoyo: true,
            repeat: -1
        });
    }

    collect() {
        if (this.collected) return false;
        this.collected = true;
        soundManager.play('collect');
        this.scene.tweens.add({
            targets: this,
            scale: 0.3,
            alpha: 0,
            y: this.y - 40,
            duration: 300,
            onComplete: () => this.destroy()
        });
        return true;
    }
}

// Main Scene
class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });
        this.currentLevel = 0;
        this.lives = GAME_CONFIG.maxLives;
        this.health = GAME_CONFIG.playerMaxHealth;
        this.score = 0;
        this.conceptIndex = 0;
    }

    preload() {
        this.load.image('floor', 'assets/floor.png');
        this.load.image('walls', 'assets/walls.png');
        this.load.image('ghost', 'assets/ghost.png');
        this.load.image('treasure', 'assets/treasure.png');
        this.load.image('logo', 'assets/aiqnex_logo.png');
        this.load.spritesheet('player', 'assets/player_sheet.png', {
            frameWidth: 352,
            frameHeight: 768
        });
    }

    create() {
        soundManager.init();
        this.levelConfig = LEVELS[this.currentLevel];
        this.health = GAME_CONFIG.playerMaxHealth;
        this.score = 0;
        this.gameOver = false;
        this.lastDamageTime = 0;
        this.conceptIndex = this.currentLevel === 0 ? 0 : 6;

        this.createMap();
        this.createLogos();
        this.createPlayer();
        this.createTreasures();
        this.createGhosts();
        this.setGhostTargets();
        this.createControls();
        this.setupCamera();
        this.createUI();
        this.setupCollisions();
        this.updateExternalUI();
        this.showLevelIntro();
    }

    createLogos() {
        const T = GAME_CONFIG.tileSize;

        // Level-specific logo positions in open floor areas (center of rooms/corridors)
        const level1Positions = [
            { x: T * 6, y: T * 6 },      // Top-left room
            { x: T * 6, y: T * 18 },     // Left corridor
            { x: T * 20, y: T * 8 },     // Top-center area
            { x: T * 35, y: T * 25 },    // Right area
            { x: T * 44, y: T * 8 }      // Top-right area
        ];

        const level2Positions = [
            { x: T * 7, y: T * 6 },      // Top-left room
            { x: T * 7, y: T * 18 },     // Left corridor
            { x: T * 7, y: T * 42 },     // Bottom-left
            { x: T * 22, y: T * 8 },     // Top-center
            { x: T * 22, y: T * 42 },    // Bottom-center
            { x: T * 38, y: T * 8 },     // Top-right area
            { x: T * 52, y: T * 28 }     // Right corridor
        ];

        const positions = this.currentLevel === 0 ? level1Positions : level2Positions;

        positions.forEach(pos => {
            const logo = this.add.image(pos.x, pos.y, 'logo');
            logo.setScale(0.35);
            logo.setAlpha(0.8);
            logo.setDepth(0.5);
        });
    }

    showLevelIntro() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;

        const bg = this.add.rectangle(centerX, centerY, 550, 180, 0x000000, 0.9)
            .setScrollFactor(0).setDepth(300);
        const logo = this.add.image(centerX, centerY - 50, 'logo')
            .setScale(0.12).setScrollFactor(0).setDepth(301);
        const title = this.add.text(centerX, centerY + 10,
            `LEVEL ${this.currentLevel + 1}: ${this.levelConfig.name}`, {
            fontSize: '24px', fill: '#ffd700', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        const subtitle = this.add.text(centerX, centerY + 50,
            'Collect AI & Quantum knowledge treasures!', {
            fontSize: '16px', fill: '#a78bfa'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);

        this.time.delayedCall(2500, () => {
            this.tweens.add({
                targets: [bg, logo, title, subtitle],
                alpha: 0,
                duration: 500,
                onComplete: () => { bg.destroy(); logo.destroy(); title.destroy(); subtitle.destroy(); }
            });
        });
    }

    showConceptPopup(concept) {
        const centerX = this.cameras.main.scrollX + this.cameras.main.width / 2;
        const centerY = this.cameras.main.scrollY + this.cameras.main.height / 2;

        const bg = this.add.rectangle(centerX, centerY, 500, 200, 0x1a1a3e, 0.95)
            .setStrokeStyle(3, 0x8b5cf6).setDepth(250);
        const badge = this.add.text(centerX, centerY - 60, `🎓 ${concept.name}`, {
            fontSize: '28px', fill: '#ffd700', fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(251);
        const title = this.add.text(centerX, centerY - 25, concept.title, {
            fontSize: '20px', fill: '#22c55e'
        }).setOrigin(0.5).setDepth(251);
        const desc = this.add.text(centerX, centerY + 30, concept.desc, {
            fontSize: '14px', fill: '#ffffff', wordWrap: { width: 450 }, align: 'center'
        }).setOrigin(0.5).setDepth(251);

        this.time.delayedCall(1200, () => {
            this.tweens.add({
                targets: [bg, badge, title, desc],
                alpha: 0, y: centerY - 50,
                duration: 400,
                onComplete: () => { bg.destroy(); badge.destroy(); title.destroy(); desc.destroy(); }
            });
        });
    }

    updateExternalUI() {
        if (typeof updateExternalUI === 'function') {
            updateExternalUI({
                level: this.currentLevel + 1,
                health: (this.health / GAME_CONFIG.playerMaxHealth) * 100,
                lives: this.lives,
                treasures: this.score,
                totalTreasures: this.levelConfig.treasureCount
            });
        }
    }

    createMap() {
        const mapWidth = this.levelConfig.mapWidth * GAME_CONFIG.tileSize;
        const mapHeight = this.levelConfig.mapHeight * GAME_CONFIG.tileSize;
        const T = GAME_CONFIG.tileSize;

        this.add.rectangle(0, 0, mapWidth, mapHeight, 0x0a0a1a).setOrigin(0);
        this.add.tileSprite(0, 0, mapWidth, mapHeight, 'floor').setOrigin(0);

        this.walls = this.physics.add.staticGroup();

        const addWall = (x, y, w, h) => {
            this.add.rectangle(x + w / 2 + 4, y + h / 2 + 4, w, h, 0x000000, 0.5).setDepth(1);
            const wall = this.add.tileSprite(x + w / 2, y + h / 2, w, h, 'walls').setDepth(2);
            this.walls.add(wall);
            this.add.rectangle(x + w / 2, y + 2, w, 3, 0x6366f1, 0.4).setDepth(3);
        };

        const wt = T * 1.5;
        addWall(0, 0, mapWidth, wt);
        addWall(0, mapHeight - wt, mapWidth, wt);
        addWall(0, 0, wt, mapHeight);
        addWall(mapWidth - wt, 0, wt, mapHeight);

        if (this.currentLevel === 0) {
            addWall(T * 12, T, T, T * 12); addWall(T * 12, T * 18, T, T * 10);
            addWall(T * 25, T * 8, T, T * 15); addWall(T * 38, T, T, T * 18);
            addWall(T, T * 10, T * 8, T); addWall(T * 15, T * 12, T * 8, T);
            addWall(T, T * 22, T * 10, T); addWall(T * 28, T * 18, T * 8, T);
        } else {
            addWall(T * 15, T, T, T * 12); addWall(T * 15, T * 18, T, T * 12);
            addWall(T * 15, T * 35, T, T * 15); addWall(T * 30, T * 5, T, T * 18);
            addWall(T * 30, T * 28, T, T * 22); addWall(T * 45, T, T, T * 15);
            addWall(T * 45, T * 22, T, T * 10); addWall(T * 45, T * 38, T, T * 12);
            addWall(T, T * 12, T * 10, T); addWall(T * 18, T * 12, T * 10, T);
            addWall(T, T * 25, T * 12, T); addWall(T * 18, T * 20, T * 10, T);
            addWall(T * 33, T * 15, T * 10, T); addWall(T * 48, T * 18, T * 10, T);
        }

        this.physics.world.setBounds(0, 0, mapWidth, mapHeight);
    }

    createPlayer() {
        this.player = this.physics.add.sprite(80, 80, 'player', 0);
        this.player.setScale(GAME_CONFIG.playerScale);
        this.player.setCollideWorldBounds(true);
        this.player.setDepth(10);
        this.player.body.setSize(this.player.width * 0.4, this.player.height * 0.3);
        this.player.body.setOffset(this.player.width * 0.3, this.player.height * 0.5);

        if (!this.anims.exists('walk')) {
            this.anims.create({ key: 'walk', frames: this.anims.generateFrameNumbers('player', { start: 0, end: 3 }), frameRate: 8, repeat: -1 });
            this.anims.create({ key: 'idle', frames: [{ key: 'player', frame: 0 }], frameRate: 1 });
        }
    }

    createTreasures() {
        this.treasures = this.add.group();
        const T = GAME_CONFIG.tileSize;
        const positions = this.currentLevel === 0 ? [
            { x: T * 3, y: T * 3 }, { x: T * 8, y: T * 15 }, { x: T * 5, y: T * 28 },
            { x: T * 18, y: T * 5 }, { x: T * 30, y: T * 22 }, { x: T * 42, y: T * 12 }
        ] : [
            { x: T * 3, y: T * 3 }, { x: T * 12, y: T * 8 }, { x: T * 8, y: T * 20 },
            { x: T * 5, y: T * 32 }, { x: T * 10, y: T * 45 }, { x: T * 22, y: T * 15 },
            { x: T * 25, y: T * 38 }, { x: T * 38, y: T * 10 }, { x: T * 40, y: T * 28 },
            { x: T * 55, y: T * 5 }, { x: T * 55, y: T * 45 }, { x: T * 50, y: T * 35 }
        ];

        positions.forEach((pos, i) => {
            const conceptIdx = (this.currentLevel === 0 ? 0 : 6) + i;
            this.treasures.add(new Treasure(this, pos.x, pos.y, AI_CONCEPTS[conceptIdx] || AI_CONCEPTS[0]));
        });
    }

    createGhosts() {
        this.ghosts = this.add.group();
        const T = GAME_CONFIG.tileSize;
        const positions = this.currentLevel === 0 ? [
            { x: T * 20, y: T * 10 }, { x: T * 30, y: T * 15 }, { x: T * 15, y: T * 25 },
            { x: T * 35, y: T * 30 }, { x: T * 10, y: T * 35 }
        ] : [
            { x: T * 8, y: T * 15 }, { x: T * 12, y: T * 30 }, { x: T * 22, y: T * 25 },
            { x: T * 35, y: T * 20 }, { x: T * 50, y: T * 25 }, { x: T * 5, y: T * 40 },
            { x: T * 55, y: T * 12 }, { x: T * 40, y: T * 42 }
        ];

        positions.forEach(pos => {
            this.ghosts.add(new Ghost(this, pos.x, pos.y, this.levelConfig.ghostSpeed));
        });
    }

    setGhostTargets() {
        this.ghosts.children.iterate(g => g && g.setTarget(this.player));
    }

    createControls() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' });
        this.touchInput = { up: false, down: false, left: false, right: false };

        ['up', 'down', 'left', 'right'].forEach(dir => {
            const btn = document.getElementById(`btn-${dir}`);
            if (btn) {
                btn.addEventListener('touchstart', e => { e.preventDefault(); this.touchInput[dir] = true; });
                btn.addEventListener('touchend', e => { e.preventDefault(); this.touchInput[dir] = false; });
                btn.addEventListener('mousedown', () => this.touchInput[dir] = true);
                btn.addEventListener('mouseup', () => this.touchInput[dir] = false);
                btn.addEventListener('mouseleave', () => this.touchInput[dir] = false);
            }
        });
    }

    setupCamera() {
        const mw = this.levelConfig.mapWidth * GAME_CONFIG.tileSize;
        const mh = this.levelConfig.mapHeight * GAME_CONFIG.tileSize;
        this.cameras.main.setBounds(0, 0, mw, mh);
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    }

    createUI() {
        this.add.text(10, 10, `🎮 ${this.levelConfig.name}`, {
            fontSize: '16px', fill: '#a78bfa', stroke: '#000', strokeThickness: 3
        }).setScrollFactor(0).setDepth(100);
    }

    setupCollisions() {
        this.physics.add.collider(this.player, this.walls);
        this.physics.add.overlap(this.player, this.treasures, this.collectTreasure, null, this);
        this.physics.add.overlap(this.player, this.ghosts, this.hitByGhost, null, this);
    }

    collectTreasure(player, treasure) {
        if (treasure.collect()) {
            this.score++;
            this.showConceptPopup(treasure.concept);
            this.updateExternalUI();

            if (this.score >= this.levelConfig.treasureCount) {
                this.levelComplete();
            }
        }
    }

    hitByGhost(player, ghost) {
        const now = this.time.now;
        if (now - this.lastDamageTime < GAME_CONFIG.damageCooldown) return;
        this.lastDamageTime = now;
        this.health -= GAME_CONFIG.ghostDamage;
        soundManager.play('hit');

        this.player.setTint(0xff0000);
        this.time.delayedCall(200, () => this.player.clearTint());
        this.cameras.main.shake(100, 0.01);
        this.updateExternalUI();

        if (this.health <= 0) this.loseLife();
    }

    loseLife() {
        this.lives--;
        this.updateExternalUI();

        if (this.lives <= 0) {
            this.gameOverScreen();
        } else {
            this.health = GAME_CONFIG.playerMaxHealth;
            this.player.setPosition(80, 80);
            this.updateExternalUI();
            this.cameras.main.flash(500, 255, 0, 0);
        }
    }

    levelComplete() {
        if (this.gameOver) return;
        this.gameOver = true;
        this.physics.pause();
        soundManager.play('levelup');

        const cx = this.cameras.main.scrollX + this.cameras.main.width / 2;
        const cy = this.cameras.main.scrollY + this.cameras.main.height / 2;

        this.add.rectangle(cx, cy, 500, 250, 0x000000, 0.95).setDepth(200);
        this.add.image(cx, cy - 80, 'logo').setScale(0.1).setDepth(201);
        this.add.text(cx, cy - 30, '🎉 LEVEL COMPLETE! 🎉', { fontSize: '28px', fill: '#ffd700' }).setOrigin(0.5).setDepth(201);

        if (this.currentLevel < LEVELS.length - 1) {
            const btn = this.add.text(cx, cy + 40, '[ NEXT LEVEL → ]', {
                fontSize: '22px', fill: '#22c55e', backgroundColor: '#1a1a3e', padding: { x: 20, y: 12 }
            }).setOrigin(0.5).setDepth(201).setInteractive({ useHandCursor: true });
            btn.on('pointerdown', () => { this.currentLevel++; this.scene.restart(); });
        } else {
            this.add.text(cx, cy + 20, '🏆 CONGRATULATIONS! 🏆', { fontSize: '24px', fill: '#22c55e' }).setOrigin(0.5).setDepth(201);
            this.add.text(cx, cy + 50, 'You mastered AI & Quantum concepts!', { fontSize: '16px', fill: '#fff' }).setOrigin(0.5).setDepth(201);
            const btn = this.add.text(cx, cy + 90, '[ PLAY AGAIN ]', {
                fontSize: '20px', fill: '#ffd700', backgroundColor: '#1a1a3e', padding: { x: 20, y: 10 }
            }).setOrigin(0.5).setDepth(201).setInteractive({ useHandCursor: true });
            btn.on('pointerdown', () => { this.currentLevel = 0; this.lives = GAME_CONFIG.maxLives; this.scene.restart(); });
        }
    }

    gameOverScreen() {
        if (this.gameOver) return;
        this.gameOver = true;
        this.physics.pause();
        soundManager.play('gameover');

        const cx = this.cameras.main.scrollX + this.cameras.main.width / 2;
        const cy = this.cameras.main.scrollY + this.cameras.main.height / 2;

        this.add.rectangle(cx, cy, 450, 200, 0x000000, 0.95).setDepth(200);
        this.add.text(cx, cy - 50, '💀 GAME OVER 💀', { fontSize: '36px', fill: '#ff0000' }).setOrigin(0.5).setDepth(201);
        const btn = this.add.text(cx, cy + 40, '[ TRY AGAIN ]', {
            fontSize: '22px', fill: '#00ff00', backgroundColor: '#1a1a3e', padding: { x: 20, y: 12 }
        }).setOrigin(0.5).setDepth(201).setInteractive({ useHandCursor: true });
        btn.on('pointerdown', () => { this.currentLevel = 0; this.lives = GAME_CONFIG.maxLives; this.scene.restart(); });
        this.input.keyboard.once('keydown-R', () => { this.currentLevel = 0; this.lives = GAME_CONFIG.maxLives; this.scene.restart(); });
    }

    update(time, delta) {
        if (this.gameOver || !this.player) return;

        this.ghosts.children.iterate(g => g && g.update(time, delta));

        const speed = GAME_CONFIG.playerSpeed;
        this.player.body.setVelocity(0);
        let moving = false;

        if (this.cursors.left.isDown || this.wasd.left.isDown || this.touchInput.left) {
            this.player.body.setVelocityX(-speed); this.player.flipX = true; moving = true;
        } else if (this.cursors.right.isDown || this.wasd.right.isDown || this.touchInput.right) {
            this.player.body.setVelocityX(speed); this.player.flipX = false; moving = true;
        }
        if (this.cursors.up.isDown || this.wasd.up.isDown || this.touchInput.up) {
            this.player.body.setVelocityY(-speed); moving = true;
        } else if (this.cursors.down.isDown || this.wasd.down.isDown || this.touchInput.down) {
            this.player.body.setVelocityY(speed); moving = true;
        }

        if (this.player.body.velocity.x !== 0 && this.player.body.velocity.y !== 0) {
            this.player.body.velocity.normalize().scale(speed);
        }

        this.player.anims.play(moving ? 'walk' : 'idle', true);
    }
}

// Detect mobile and adjust game size
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
const gameWidth = isMobile ? Math.min(window.innerWidth - 20, 400) : 800;
const gameHeight = isMobile ? Math.min(window.innerHeight - 250, 350) : 600;

const config = {
    type: Phaser.AUTO,
    width: gameWidth,
    height: gameHeight,
    parent: 'game-container',
    pixelArt: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_HORIZONTALLY
    },
    physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
    scene: MainScene
};

window.game = new Phaser.Game(config);
window.toggleSound = () => {
    const enabled = soundManager.toggle();
    document.getElementById('sound-toggle').textContent = enabled ? '🔊' : '🔇';
};

// Handle resize
window.addEventListener('resize', () => {
    if (window.game && window.game.scale) {
        window.game.scale.refresh();
    }
});
