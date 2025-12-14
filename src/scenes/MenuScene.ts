import Phaser from 'phaser';

/**
 * Scène de menu - Demande permission gyroscope et lance le jeu
 */
export class MenuScene extends Phaser.Scene {
    private startButton?: Phaser.GameObjects.Text;
    private gyroStatus?: Phaser.GameObjects.Text;

    constructor() {
        super({ key: 'MenuScene' });
    }

    create(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Titre
        const title = this.add.text(width / 2, height / 3, 'MARIO RUNNER', {
            fontSize: '64px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 6,
        });
        title.setOrigin(0.5);

        // Instructions
        const instructions = this.add.text(
            width / 2,
            height / 2,
            'Inclinez le téléphone pour avancer/reculer\nAppuyez sur le bouton pour sauter',
            {
                fontSize: '24px',
                color: '#ffffff',
                align: 'center',
            }
        );
        instructions.setOrigin(0.5);

        // Bouton démarrer
        this.startButton = this.add.text(width / 2, height / 1.5, 'DÉMARRER', {
            fontSize: '48px',
            color: '#4CAF50',
            fontStyle: 'bold',
            backgroundColor: '#000000',
            padding: { x: 20, y: 10 },
        });
        this.startButton.setOrigin(0.5);
        this.startButton.setInteractive({ useHandCursor: true });

        // Status gyroscope
        this.gyroStatus = this.add.text(width / 2, height - 100, '', {
            fontSize: '18px',
            color: '#ffeb3b',
            align: 'center',
        });
        this.gyroStatus.setOrigin(0.5);

        // Click sur le bouton
        this.startButton.on('pointerdown', async () => {
            await this.requestGyroPermission();
        });

        // Effet hover
        this.startButton.on('pointerover', () => {
            this.startButton?.setScale(1.1);
        });

        this.startButton.on('pointerout', () => {
            this.startButton?.setScale(1);
        });
    }

    /**
     * Demande la permission gyroscope (iOS) et lance le jeu
     */
    private async requestGyroPermission(): Promise<void> {
        try {
            // iOS 13+ nécessite une permission explicite
            if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
                this.gyroStatus?.setText('Demande de permission gyroscope...');

                const permission = await (DeviceOrientationEvent as any).requestPermission();

                if (permission === 'granted') {
                    this.gyroStatus?.setText('✓ Permission accordée');
                    this.startGame();
                } else {
                    this.gyroStatus?.setText('✗ Permission refusée - Le gyroscope ne fonctionnera pas');
                    setTimeout(() => this.startGame(), 2000);
                }
            } else {
                // Android ou navigateurs sans permission requise
                this.gyroStatus?.setText('✓ Gyroscope disponible');
                this.startGame();
            }
        } catch (error) {
            console.error('Erreur permission gyroscope:', error);
            this.gyroStatus?.setText('✗ Erreur gyroscope - Continuez quand même');
            setTimeout(() => this.startGame(), 2000);
        }
    }

    /**
     * Lance la scène de jeu
     */
    private startGame(): void {
        this.scene.start('GameScene');
    }
}
