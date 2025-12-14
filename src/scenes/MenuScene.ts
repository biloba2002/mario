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
        this.gyroStatus = this.add.text(width / 2, height - 150, '', {
            fontSize: '16px',
            color: '#ffeb3b',
            align: 'center',
            backgroundColor: '#000000',
            padding: { x: 10, y: 10 },
            wordWrap: { width: width - 40 },
        });
        this.gyroStatus.setOrigin(0.5);

        // Click sur le bouton
        this.startButton.on('pointerdown', () => {
            this.requestGyroPermission();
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
    private requestGyroPermission(): void {
        let debugInfo = '🔍 Vérification...\n';
        debugInfo += `DeviceOrientation: ${!!window.DeviceOrientationEvent}\n`;
        debugInfo += `requestPermission: ${typeof (DeviceOrientationEvent as any).requestPermission}\n`;
        debugInfo += `HTTPS: ${window.location.protocol === 'https:'}\n`;
        debugInfo += `UserAgent: ${navigator.userAgent.substring(0, 50)}...`;

        this.gyroStatus?.setText(debugInfo);

        // iOS 13+ nécessite une permission explicite
        if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
            setTimeout(() => {
                this.gyroStatus?.setText('📱 iOS détecté\nDemande permission...');
            }, 1000);

            (DeviceOrientationEvent as any).requestPermission()
                .then((response: string) => {
                    if (response === 'granted') {
                        this.gyroStatus?.setText('✅ Permission accordée\nLancement du jeu...');
                        setTimeout(() => this.startGame(), 500);
                    } else {
                        this.gyroStatus?.setText(`❌ Permission: ${response}\nLancement quand même...`);
                        setTimeout(() => this.startGame(), 2000);
                    }
                })
                .catch((error: Error) => {
                    this.gyroStatus?.setText(`❌ Erreur:\n${error.message}\n${error.name}\nLancement quand même...`);
                    setTimeout(() => this.startGame(), 3000);
                });
        } else {
            // Android ou navigateurs sans permission requise
            setTimeout(() => {
                this.gyroStatus?.setText('✅ Android/Desktop\nGyroscope disponible\nLancement...');
                setTimeout(() => this.startGame(), 500);
            }, 1000);
        }
    }

    /**
     * Lance la scène de jeu
     */
    private startGame(): void {
        this.scene.start('GameScene');
    }
}
