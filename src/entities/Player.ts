import Phaser from 'phaser';
import {
    PLAYER_GRAVITY,
    PLAYER_JUMP_VELOCITY,
    PLAYER_MAX_SPEED,
    PLAYER_ACCELERATION,
    PLAYER_MAX_JUMPS,
    RESPAWN_INVINCIBILITY_TIME,
} from '../utils/constants';

/**
 * Classe du joueur
 * Gère le mouvement, les animations, et les collisions
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
    private isJumping: boolean = false;
    private velocityX: number = 0;
    private jumpCount: number = 0; // Compteur de sauts (pour double saut)
    private isInvincible: boolean = false; // Invincibilité temporaire après respawn
    private invincibilityTimer?: Phaser.Time.TimerEvent;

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
        body.setCollideWorldBounds(true); // Collision avec les limites du monde
        body.onWorldBounds = true; // Active les événements de collision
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
     * Fait sauter le joueur (avec support du double saut)
     */
    public jump(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;

        // Réinitialiser le compteur de sauts au sol
        if (body.touching.down) {
            this.jumpCount = 0;
        }

        // Autoriser le saut si on n'a pas dépassé le nombre max de sauts
        if (this.jumpCount < PLAYER_MAX_JUMPS) {
            body.setVelocityY(PLAYER_JUMP_VELOCITY);
            this.jumpCount++;
            this.isJumping = true;

            // TODO: Jouer son de saut (différent pour double saut)
            console.log(`Saut ${this.jumpCount}/${PLAYER_MAX_JUMPS}`);
        }
    }

    /**
     * Met à jour les animations selon l'état
     */
    private updateAnimation(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;

        // Réinitialiser le flag de saut et le compteur si on touche le sol
        if (body.touching.down) {
            this.isJumping = false;
            this.jumpCount = 0;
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
     * Active l'invincibilité temporaire (après respawn)
     */
    public makeInvincible(scene: Phaser.Scene): void {
        this.isInvincible = true;

        // Effet visuel clignotant
        scene.tweens.add({
            targets: this,
            alpha: 0.3,
            duration: 150,
            yoyo: true,
            repeat: Math.floor(RESPAWN_INVINCIBILITY_TIME / 300),
            onComplete: () => {
                this.alpha = 1;
            },
        });

        // Timer d'invincibilité
        if (this.invincibilityTimer) {
            this.invincibilityTimer.destroy();
        }

        this.invincibilityTimer = scene.time.delayedCall(RESPAWN_INVINCIBILITY_TIME, () => {
            this.isInvincible = false;
            console.log('Invincibilité terminée');
        });
    }

    /**
     * Vérifie si le joueur est invincible
     */
    public getIsInvincible(): boolean {
        return this.isInvincible;
    }

    /**
     * Update appelé chaque frame
     */
    public update(): void {
        // Logique supplémentaire si nécessaire
    }

    /**
     * Nettoie les ressources
     */
    destroy(): void {
        if (this.invincibilityTimer) {
            this.invincibilityTimer.destroy();
        }
        super.destroy();
    }
}
