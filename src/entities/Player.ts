import Phaser from 'phaser';
import {
    PLAYER_GRAVITY,
    PLAYER_JUMP_VELOCITY,
    PLAYER_MAX_SPEED,
    PLAYER_ACCELERATION,
} from '../utils/constants';

/**
 * Classe du joueur
 * Gère le mouvement, les animations, et les collisions
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
    private isJumping: boolean = false;
    private velocityX: number = 0;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        // Pour l'instant, utiliser un sprite simple
        // TODO: Remplacer par le spritesheet du neveu
        super(scene, x, y, 'player');

        // Ajouter à la scène
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Configuration physique
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setGravityY(PLAYER_GRAVITY);
        body.setCollideWorldBounds(true);
        body.setSize(40, 70); // Hitbox
        body.setMaxVelocity(PLAYER_MAX_SPEED, 1000);

        // Temporaire : créer un rectangle coloré si pas de texture
        if (!scene.textures.exists('player')) {
            this.createPlaceholderTexture(scene);
        }

        this.setOrigin(0.5, 1); // Origine en bas au centre
    }

    /**
     * Crée une texture temporaire pour le joueur
     */
    private createPlaceholderTexture(scene: Phaser.Scene): void {
        const graphics = scene.add.graphics();
        graphics.fillStyle(0xFF0000, 1);
        graphics.fillRect(0, 0, 50, 80);
        graphics.generateTexture('player', 50, 80);
        graphics.destroy();

        this.setTexture('player');
    }

    /**
     * Met à jour le mouvement du joueur
     * @param direction -1 (gauche), 0 (immobile), 1 (droite)
     */
    public move(direction: number): void {
        const body = this.body as Phaser.Physics.Arcade.Body;

        // Accélération progressive
        if (direction !== 0) {
            this.velocityX += direction * PLAYER_ACCELERATION;
            this.velocityX = Phaser.Math.Clamp(
                this.velocityX,
                -PLAYER_MAX_SPEED,
                PLAYER_MAX_SPEED
            );
        } else {
            // Décélération quand pas d'input
            this.velocityX *= 0.9;
            if (Math.abs(this.velocityX) < 1) {
                this.velocityX = 0;
            }
        }

        body.setVelocityX(this.velocityX);

        // Orientation du sprite
        if (this.velocityX < -10) {
            this.setFlipX(true);
        } else if (this.velocityX > 10) {
            this.setFlipX(false);
        }

        // Animation (quand les sprites seront disponibles)
        this.updateAnimation();
    }

    /**
     * Fait sauter le joueur
     */
    public jump(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;

        // Vérifier si au sol
        if (body.touching.down && !this.isJumping) {
            body.setVelocityY(PLAYER_JUMP_VELOCITY);
            this.isJumping = true;

            // TODO: Jouer son de saut
        }
    }

    /**
     * Met à jour les animations selon l'état
     */
    private updateAnimation(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;

        // Réinitialiser le flag de saut si on touche le sol
        if (body.touching.down) {
            this.isJumping = false;
        }

        // TODO: Jouer les animations appropriées
        // - idle si velocityX proche de 0 et au sol
        // - walk/run si velocityX > 0 et au sol
        // - jump si isJumping
    }

    /**
     * Retourne si le joueur est au sol
     */
    public isOnGround(): boolean {
        const body = this.body as Phaser.Physics.Arcade.Body;
        return body.touching.down;
    }

    /**
     * Retourne la vitesse horizontale actuelle
     */
    public getVelocityX(): number {
        return this.velocityX;
    }

    /**
     * Update appelé chaque frame
     */
    public update(): void {
        // Logique supplémentaire si nécessaire
    }
}
