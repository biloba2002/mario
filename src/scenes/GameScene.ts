import Phaser from 'phaser';
import { LEVEL_DURATION } from '../utils/constants';
import { Player } from '../entities/Player';
import { GyroControl } from '../controls/GyroControl';
import { JumpButton } from '../controls/JumpButton';

/**
 * Scène principale du jeu
 * Supporte PC (clavier) et Mobile (gyroscope + tactile)
 */
export class GameScene extends Phaser.Scene {
    private player?: Player;
    private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
    private gyroControl?: GyroControl;
    private jumpButton?: JumpButton;

    // Plateformes et groupes
    private platforms?: Phaser.Physics.Arcade.StaticGroup;
    private obstacles?: Phaser.Physics.Arcade.Group;
    private gifts?: Phaser.Physics.Arcade.Group;

    // Background
    private background?: Phaser.GameObjects.TileSprite;

    // UI
    private scoreText?: Phaser.GameObjects.Text;
    private timerText?: Phaser.GameObjects.Text;
    private controlInfoText?: Phaser.GameObjects.Text;

    // Game state
    private score: number = 0;
    private timeRemaining: number = LEVEL_DURATION;
    private gameStartTime: number = 0;
    private isMobile: boolean = false;

    constructor() {
        super({ key: 'GameScene' });
    }

    create(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.gameStartTime = this.time.now;

        // Détecter si mobile
        this.isMobile = this.sys.game.device.os.android || this.sys.game.device.os.iOS;

        // Créer le background qui défile
        this.createBackground();

        // Créer les plateformes
        this.createPlatforms();

        // Créer le joueur
        this.player = new Player(this, 200, height - 150);

        // Collision joueur / plateformes
        this.physics.add.collider(this.player, this.platforms!);

        // Créer les groupes d'objets
        this.createObjectGroups();

        // Configuration caméra (suit le joueur)
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setBounds(0, 0, width * 3, height); // Niveau 3x plus large

        // Contrôles PC (clavier)
        this.cursors = this.input.keyboard?.createCursorKeys();

        // Contrôles Mobile (gyroscope + bouton tactile)
        if (this.isMobile) {
            this.setupMobileControls();
        }

        // UI
        this.createUI();

        // Générer quelques obstacles et cadeaux de test
        this.spawnTestObjects();

        console.log(`GameScene créée - Mode: ${this.isMobile ? 'Mobile' : 'PC'}`);
    }

    /**
     * Crée le background qui défile
     */
    private createBackground(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Background temporaire (sera remplacé par une vraie image)
        const graphics = this.add.graphics();

        // Ciel dégradé
        graphics.fillGradientStyle(0x87CEEB, 0x87CEEB, 0xE0F6FF, 0xE0F6FF, 1);
        graphics.fillRect(0, 0, width, height);

        // Nuages simples
        graphics.fillStyle(0xFFFFFF, 0.6);
        for (let i = 0; i < 5; i++) {
            const x = (width / 5) * i + 50;
            const y = 100 + Math.random() * 100;
            graphics.fillCircle(x, y, 30);
            graphics.fillCircle(x + 20, y, 25);
            graphics.fillCircle(x + 40, y, 30);
        }

        graphics.generateTexture('sky', width, height);
        graphics.destroy();

        this.background = this.add.tileSprite(0, 0, width * 3, height, 'sky');
        this.background.setOrigin(0, 0);
        this.background.setScrollFactor(0.3); // Effet parallaxe
    }

    /**
     * Crée les plateformes du niveau
     */
    private createPlatforms(): void {
        this.platforms = this.physics.add.staticGroup();

        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Sol principal (très large pour le niveau)
        const groundWidth = width * 3;
        const ground = this.add.rectangle(groundWidth / 2, height - 25, groundWidth, 50, 0x8B4513);
        this.physics.add.existing(ground, true);
        this.platforms.add(ground);

        // Plateformes en l'air (exemples)
        const platformPositions = [
            { x: 400, y: height - 200, w: 200, h: 30 },
            { x: 700, y: height - 300, w: 150, h: 30 },
            { x: 1000, y: height - 250, w: 200, h: 30 },
            { x: 1400, y: height - 350, w: 180, h: 30 },
            { x: 1800, y: height - 200, w: 220, h: 30 },
            { x: 2200, y: height - 300, w: 200, h: 30 },
            { x: 2600, y: height - 250, w: 150, h: 30 },
        ];

        platformPositions.forEach((pos) => {
            const platform = this.add.rectangle(pos.x, pos.y, pos.w, pos.h, 0x6B8E23);
            this.physics.add.existing(platform, true);
            this.platforms!.add(platform);
        });
    }

    /**
     * Crée les groupes d'obstacles et cadeaux
     */
    private createObjectGroups(): void {
        this.obstacles = this.physics.add.group();
        this.gifts = this.physics.add.group();

        // Collisions
        this.physics.add.overlap(this.player!, this.gifts, this.collectGift, undefined, this);
        this.physics.add.overlap(this.player!, this.obstacles, this.hitObstacle, undefined, this);
    }

    /**
     * Génère des objets de test
     */
    private spawnTestObjects(): void {
        const height = this.cameras.main.height;

        // Quelques cadeaux
        [600, 1200, 1800, 2400].forEach((x) => {
            const gift = this.add.circle(x, height - 100, 20, 0xFFEB3B);
            this.physics.add.existing(gift);
            this.gifts!.add(gift);
        });

        // Quelques obstacles
        [800, 1500, 2200].forEach((x) => {
            const obstacle = this.add.rectangle(x, height - 80, 40, 60, 0xF44336);
            this.physics.add.existing(obstacle);
            this.obstacles!.add(obstacle);
        });
    }

    /**
     * Configure les contrôles mobile
     */
    private setupMobileControls(): void {
        // Gyroscope
        this.gyroControl = new GyroControl();

        // Bouton de saut
        this.jumpButton = new JumpButton(this, () => {
            this.player?.jump();
        });
    }

    /**
     * Crée l'interface utilisateur
     */
    private createUI(): void {
        // Score
        this.scoreText = this.add.text(20, 20, 'Score: 0', {
            fontSize: '32px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        });
        this.scoreText.setScrollFactor(0);
        this.scoreText.setDepth(100);

        // Timer
        this.timerText = this.add.text(this.cameras.main.width / 2, 20, '3:00', {
            fontSize: '32px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        });
        this.timerText.setOrigin(0.5, 0);
        this.timerText.setScrollFactor(0);
        this.timerText.setDepth(100);

        // Info contrôles
        const controlText = this.isMobile
            ? 'Inclinez pour bouger • Bouton pour sauter'
            : 'Flèches pour bouger • Espace pour sauter';

        this.controlInfoText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height - 30,
            controlText,
            {
                fontSize: '18px',
                color: '#ffffff',
                backgroundColor: '#00000088',
                padding: { x: 10, y: 5 },
            }
        );
        this.controlInfoText.setOrigin(0.5);
        this.controlInfoText.setScrollFactor(0);
        this.controlInfoText.setDepth(100);

        // Bouton retour menu
        const backButton = this.add.text(this.cameras.main.width - 20, 20, '⬅ Menu', {
            fontSize: '24px',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 },
        });
        backButton.setOrigin(1, 0);
        backButton.setScrollFactor(0);
        backButton.setDepth(100);
        backButton.setInteractive({ useHandCursor: true });
        backButton.on('pointerdown', () => {
            this.cleanup();
            this.scene.start('MenuScene');
        });
    }

    update(time: number): void {
        if (!this.player) return;

        // Mise à jour du timer
        this.updateTimer(time);

        // Gestion des contrôles
        let direction = 0;

        // PC : Clavier
        if (this.cursors) {
            if (this.cursors.left.isDown) {
                direction = -1;
            } else if (this.cursors.right.isDown) {
                direction = 1;
            }

            // Saut avec Espace
            if (Phaser.Input.Keyboard.JustDown(this.cursors.space!)) {
                this.player.jump();
            }

            // Saut avec flèche haut (alternative)
            if (Phaser.Input.Keyboard.JustDown(this.cursors.up!)) {
                this.player.jump();
            }
        }

        // Mobile : Gyroscope
        if (this.gyroControl && this.isMobile) {
            const tiltValue = this.gyroControl.getTiltValue();
            direction = tiltValue; // -1 à 1
        }

        // Déplacer le joueur
        this.player.move(direction);
        this.player.update();

        // Scroll du background (effet parallaxe)
        if (this.background) {
            this.background.tilePositionX = this.cameras.main.scrollX * 0.3;
        }
    }

    /**
     * Met à jour le timer
     */
    private updateTimer(time: number): void {
        const elapsed = Math.floor((time - this.gameStartTime) / 1000);
        this.timeRemaining = LEVEL_DURATION - elapsed;

        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.endGame();
        }

        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        this.timerText?.setText(`${minutes}:${seconds.toString().padStart(2, '0')}`);

        // Changement de couleur si temps faible
        if (this.timeRemaining <= 30) {
            this.timerText?.setColor('#FF0000');
        }
    }

    /**
     * Collecte un cadeau
     */
    private collectGift(_player: any, gift: any): void {
        gift.destroy();
        this.addScore(100);
        // TODO: Son de collecte
    }

    /**
     * Collision avec un obstacle
     */
    private hitObstacle(_player: any, obstacle: any): void {
        obstacle.destroy();
        this.addScore(-50);
        // TODO: Son de dégât, animation
    }

    /**
     * Ajoute des points au score
     */
    private addScore(points: number): void {
        this.score += points;
        if (this.score < 0) this.score = 0;
        this.scoreText?.setText(`Score: ${this.score}`);
    }

    /**
     * Termine le jeu
     */
    private endGame(): void {
        console.log(`Jeu terminé ! Score final: ${this.score}`);

        // TODO: Créer une EndScene
        this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            `TEMPS ÉCOULÉ!\nScore: ${this.score}`,
            {
                fontSize: '48px',
                color: '#ffffff',
                backgroundColor: '#000000',
                padding: { x: 20, y: 20 },
                align: 'center',
            }
        ).setOrigin(0.5).setScrollFactor(0).setDepth(1000);

        this.time.delayedCall(3000, () => {
            this.cleanup();
            this.scene.start('MenuScene');
        });
    }

    /**
     * Nettoyage avant de quitter la scène
     */
    private cleanup(): void {
        if (this.gyroControl) {
            this.gyroControl.destroy();
        }
        if (this.jumpButton) {
            this.jumpButton.destroy();
        }
    }
}
