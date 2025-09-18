import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import './FindEquation.css';
import correctSfx from "./correct.mp3";
import wrongSfx from "./wrong.mp3";
import backgroundMusic from "./background.mp3"; // Add your background music file
import backgroundImage from "./bg1.png"; // Add your background image file

import { Link } from 'react-router-dom';

class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.player = null;
        this.currentQuestion = null;
        this.score = 0;
        this.scoreText = null;
        this.questionText = null;
        this.cursors = null;
        this.numberGroup = null;
        this.movePointer = null;
        this.playerSpeed = 200;
        this.joystick = null;
        this.backgroundMusic = null;
        this.correctSound = null;
        this.wrongSound = null;
        this.gameMusicEnabled = true; // local flag
    }

    preload() {
        // Use arrays for audio sources (compatible with Phaser loader)
        this.load.audio('correct', [correctSfx]);
        this.load.audio('wrong', [wrongSfx]);
        this.load.audio('backgroundMusic', [backgroundMusic]);
    }

    create() {
        // Save initial music setting from config
        this.gameMusicEnabled = !!this.game.config.musicEnabled;

        // Set background color
        this.cameras.main.setBackgroundColor('#2d3436');

        // Create sounds
        try {
            this.correctSound = this.sound.add('correct');
            this.wrongSound = this.sound.add('wrong');
            this.backgroundMusic = this.sound.add('backgroundMusic', { loop: true, volume: 0.5 });
        } catch (error) {
            console.warn('Audio failed to initialize:', error);
        }

        // Try to start music now — but browsers often require a user gesture.
        // We attempt immediate play if audio context is already running; otherwise wait for user gesture.
        this.startMusicIfAllowed = async () => {
            try {
                // Resume AudioContext if suspended (autoplay policies)
                if (this.sound && this.sound.context && this.sound.context.state === 'suspended') {
                    await this.sound.context.resume();
                }
            } catch (e) {
                // ignore
            }

            if (this.gameMusicEnabled && this.backgroundMusic && !this.backgroundMusic.isPlaying) {
                try {
                    this.backgroundMusic.play();
                } catch (e) {
                    // If play failed, ignore — will wait for user gesture
                    console.warn('Background music play failed (will wait for gesture):', e);
                }
            }
        };

        // If AudioContext already running, start music immediately
        if (this.sound && this.sound.context && this.sound.context.state === 'running') {
            this.startMusicIfAllowed();
        } else {
            // Otherwise, start when the player interacts once (pointer or keyboard)
            const startOnce = () => {
                this.startMusicIfAllowed();
                // remove listeners
                this.input.off('pointerdown', startOnce);
                if (this.input.keyboard) this.input.keyboard.off('keydown', startOnce);
            };
            this.input.on('pointerdown', startOnce);
            if (this.input.keyboard) this.input.keyboard.on('keydown', startOnce);
        }

        // Create player (emoji) as a circle
        this.player = this.add.circle(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            30,
            0x0984e3
        ).setOrigin(0.5);

        // Add emoji to player
        this.playerEmoji = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            '😸',
            {
                fontSize: '32px',
            }
        ).setOrigin(0.5);

        // Set up physics
        this.physics.world.setBounds(0, 0, this.cameras.main.width, this.cameras.main.height);
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        this.physics.add.existing(this.playerEmoji);
        this.playerEmoji.body.setCollideWorldBounds(true);

        // Create number group
        this.numberGroup = this.physics.add.group();

        // Score display
        this.scoreText = this.add.text(20, 20, 'Score: 0', {
            fontSize: this.cameras.main.width < 768 ? '20px' : '35px',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
        }).setScrollFactor(0);

        // Question display
        this.questionText = this.add.text(
            this.cameras.main.centerX,
            20,
            '',
            {
                fontSize: this.cameras.main.width < 768 ? '20px' : '34px',
                color: '#ffffff',
                backgroundColor: '#000000',
                padding: { x: 5, y: 5 }
            }
        ).setOrigin(0.5).setScrollFactor(0);

        // Keyboard controls
        this.cursors = this.input.keyboard.createCursorKeys();

        // Create virtual joystick for touch devices
        if (this.sys.game.device.os.android || this.sys.game.device.os.iOS || window.innerWidth < 768) {
            this.createVirtualJoystick();
        }

        // Touch controls for numbers
        this.input.on('pointerdown', (pointer) => {
            this.movePointer = pointer;
            this.checkNumberTouch(pointer);
        });

        this.input.on('pointerup', () => {
            this.movePointer = null;
        });

        this.input.on('pointermove', (pointer) => {
            if (pointer.isDown) {
                this.movePointer = pointer;
            }
        });

        // Generate first question
        this.generateQuestion();

        // Collision detection
        this.physics.add.overlap(this.player, this.numberGroup, this.collectNumber, null, this);

        // Handle window resize
        this.scale.on('resize', this.resize, this);

        // Cleanup when scene is shutdown
        this.events.on('shutdown', () => {
            try { this.backgroundMusic && this.backgroundMusic.stop(); } catch (e) {}
        });

        this.events.on('destroy', () => {
            try { this.backgroundMusic && this.backgroundMusic.stop(); } catch (e) {}
        });
    }

    // Public API to toggle music from React
    setMusicEnabled(enabled) {
        this.gameMusicEnabled = !!enabled;
        if (this.gameMusicEnabled) {
            // try to resume audio context and play
            if (this.backgroundMusic && !this.backgroundMusic.isPlaying) {
                try {
                    if (this.sound && this.sound.context && this.sound.context.state === 'suspended') {
                        this.sound.context.resume().then(() => this.backgroundMusic.play()).catch(() => {});
                    } else {
                        this.backgroundMusic.play();
                    }
                } catch (e) {
                    console.warn('Failed to start background music:', e);
                }
            }
        } else {
            if (this.backgroundMusic && this.backgroundMusic.isPlaying) {
                try { this.backgroundMusic.stop(); } catch (e) { console.warn(e); }
            }
        }
    }

    createVirtualJoystick() {
        // Create joystick base
        const baseRadius = Math.min(40, window.innerWidth * 0.08);
        const base = this.add.circle(
            baseRadius + 10, 
            this.cameras.main.height - baseRadius - 10, 
            baseRadius, 
            0x888888, 
            0.5
        ).setScrollFactor(0).setDepth(1000);
        
        // Create joystick thumb
        const thumbRadius = Math.min(20, window.innerWidth * 0.04);
        const thumb = this.add.circle(
            base.x, 
            base.y, 
            thumbRadius, 
            0xcccccc, 
            0.7
        ).setScrollFactor(0).setDepth(1001);
        
        // Make thumb draggable
        thumb.setInteractive({ draggable: true });
        
        // Store joystick data
        this.joystick = {
            base: base,
            thumb: thumb,
            active: false,
            vector: new Phaser.Math.Vector2()
        };
        
        // Drag events
        thumb.on('drag', (pointer, dragX, dragY) => {
            // Calculate distance from base
            const distance = Phaser.Math.Distance.Between(
                this.joystick.base.x, this.joystick.base.y,
                dragX, dragY
            );
            
            // Limit thumb to base radius
            if (distance > baseRadius) {
                const angle = Phaser.Math.Angle.Between(
                    this.joystick.base.x, this.joystick.base.y,
                    dragX, dragY
                );
                thumb.x = this.joystick.base.x + Math.cos(angle) * baseRadius;
                thumb.y = this.joystick.base.y + Math.sin(angle) * baseRadius;
            } else {
                thumb.x = dragX;
                thumb.y = dragY;
            }
            
            // Calculate normalized vector
            this.joystick.vector.set(
                (thumb.x - this.joystick.base.x) / baseRadius,
                (thumb.y - this.joystick.base.y) / baseRadius
            );
            
            this.joystick.active = true;
        });
        
        thumb.on('dragend', () => {
            // Reset thumb position
            thumb.x = this.joystick.base.x;
            thumb.y = this.joystick.base.y;
            
            // Reset vector
            this.joystick.vector.set(0, 0);
            
            this.joystick.active = false;
        });
    }

    resize(gameSize) {
        if (!this.scene.settings.active) return;
        
        const width = gameSize.width;
        const height = gameSize.height;
        
        // Update camera bounds
        this.cameras.resize(width, height);
        this.physics.world.setBounds(0, 0, width, height);
        
        // Update UI elements
        this.scoreText.setStyle({ fontSize: width < 768 ? '20px' : '35px' });
        this.questionText.setStyle({ fontSize: width < 768 ? '20px' : '34px' });
        this.questionText.setPosition(width / 2, 20);
        
        // Update player position
        this.player.setPosition(width / 2, height / 2);
        this.playerEmoji.setPosition(width / 2, height / 2);
        
        // Update joystick position if it exists
        if (this.joystick) {
            const baseRadius = Math.min(40, width * 0.08);
            this.joystick.base.setPosition(baseRadius + 10, height - baseRadius - 10);
            this.joystick.thumb.setPosition(this.joystick.base.x, this.joystick.base.y);
        }
    }

    checkNumberTouch(pointer) {
        this.numberGroup.getChildren().forEach(number => {
            if (number.getBounds().contains(pointer.worldX, pointer.worldY)) {
                this.collectNumber(this.player, number);
            }
        });
    }

    generateQuestion() {
        const operations = ['+', '-', '*', '/'];
        const operation = Phaser.Utils.Array.GetRandom(operations);
        let num1, num2, answer;

        switch (operation) {
            case '+':
                num1 = Phaser.Math.Between(1, 50);
                num2 = Phaser.Math.Between(1, 50);
                answer = num1 + num2;
                break;
            case '-':
                num1 = Phaser.Math.Between(1, 50);
                num2 = Phaser.Math.Between(1, num1);
                answer = num1 - num2;
                break;
            case '*':
                num1 = Phaser.Math.Between(1, 12);
                num2 = Phaser.Math.Between(1, 12);
                answer = num1 * num2;
                break;
            case '/':
                num2 = Phaser.Math.Between(1, 12);
                answer = Phaser.Math.Between(1, 12);
                num1 = num2 * answer;
                break;
        }

        this.currentQuestion = {
            text: `${num1} ${operation} ${num2} = ?`,
            answer: answer
        };

        this.questionText.setText(this.currentQuestion.text);
        this.spawnNumbers();
    }

    spawnNumbers() {
        this.numberGroup.clear(true, true);
        const answers = [this.currentQuestion.answer];

        while (answers.length < 4) {
            let wrongAnswer;
            do {
                wrongAnswer = Phaser.Math.Between(
                    Math.max(1, this.currentQuestion.answer - 10),
                    this.currentQuestion.answer + 10
                );
            } while (answers.includes(wrongAnswer));
            answers.push(wrongAnswer);
        }

        answers.sort(() => Math.random() - 0.5);

        answers.forEach((answer) => {
            const x = Phaser.Math.Between(50, this.cameras.main.width - 50);
            const y = Phaser.Math.Between(50, this.cameras.main.height - 50);

            // Create number as a circle with glowing effect
            const number = this.add.circle(x, y, 30, this.getRandomColor())
                .setOrigin(0.5)
                .setInteractive();
                
            // Add number text
            const numberText = this.add.text(x, y, answer.toString(), {
                fontSize: this.cameras.main.width < 768 ? '20px' : '24px',
                color: '#ffffff',
                fontWeight: 'bold'
            }).setOrigin(0.5);

            this.physics.add.existing(number);
            this.physics.add.existing(numberText);
            
            number.body.setCollideWorldBounds(true);
            number.body.setBounce(0.8);
            number.body.setDrag(100, 100);
            numberText.body.setCollideWorldBounds(true);
            numberText.body.setBounce(0.8);
            numberText.body.setDrag(100, 100);
            
            number.isCorrect = answer === this.currentQuestion.answer;
            number.numberText = numberText;
            number.answer = answer;
            
            // Add glowing animation
            this.tweens.add({
                targets: number,
                scale: { from: 0.9, to: 1.1 },
                duration: 1000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
            
            // Add color changing animation
            this.tweens.add({
                targets: number,
                fillColor: { 
                    from: this.getRandomColor(), 
                    to: this.getRandomColor() 
                },
                duration: 2000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
            
            this.numberGroup.add(number);
            this.numberGroup.add(numberText);
        });
    }

    getRandomColor() {
        const colors = [
            0xff6b6b, 0x48dbfb, 0x1dd1a1, 0xfeca57, 
            0xff9ff3, 0x54a0ff, 0x5f27cd, 0xff9f43
        ];
        return Phaser.Utils.Array.GetRandom(colors);
    }

    collectNumber(player, number) {
        if (number.isCorrect) {
            try {
                this.correctSound && this.correctSound.play();
            } catch (e) {
                console.warn('Could not play sound:', e);
            }
            number.destroy();
            if (number.numberText) number.numberText.destroy();
            this.score += 10;
            this.scoreText.setText(`Score: ${this.score}`);
            this.generateQuestion();
        } else {
            try {
                this.wrongSound && this.wrongSound.play();
            } catch (e) {
                console.warn('Could not play sound:', e);
            }
            
            // Flash red to indicate wrong answer
            const originalColor = number.fillColor;
            number.setFillStyle(0xff0000);
            
            const angle = Phaser.Math.Angle.BetweenPoints(player, number);
            const force = 300;
            number.body.setVelocity(
                Math.cos(angle) * force,
                Math.sin(angle) * force
            );
            
            if (number.numberText) {
                number.numberText.body.setVelocity(
                    Math.cos(angle) * force,
                    Math.sin(angle) * force
                );
            }

            this.time.delayedCall(1000, () => {
                if (number.active) {
                    number.setFillStyle(originalColor);
                }
            });
        }
    }

    update() {
        const playerBody = this.player.body;
        const playerEmojiBody = this.playerEmoji.body;
        
        playerBody.setVelocity(0);
        playerEmojiBody.setVelocity(0);
        
        // Keyboard controls
        if (this.cursors.left.isDown) {
            playerBody.setVelocityX(-this.playerSpeed);
            playerEmojiBody.setVelocityX(-this.playerSpeed);
        } else if (this.cursors.right.isDown) {
            playerBody.setVelocityX(this.playerSpeed);
            playerEmojiBody.setVelocityX(this.playerSpeed);
        }
        if (this.cursors.up.isDown) {
            playerBody.setVelocityY(-this.playerSpeed);
            playerEmojiBody.setVelocityY(-this.playerSpeed);
        } else if (this.cursors.down.isDown) {
            playerBody.setVelocityY(this.playerSpeed);
            playerEmojiBody.setVelocityY(this.playerSpeed);
        }
        
        // Joystick controls
        if (this.joystick && this.joystick.active) {
            playerBody.setVelocity(
                this.joystick.vector.x * this.playerSpeed,
                this.joystick.vector.y * this.playerSpeed
            );
            playerEmojiBody.setVelocity(
                this.joystick.vector.x * this.playerSpeed,
                this.joystick.vector.y * this.playerSpeed
            );
        }
        
        // Mouse/touch controls
        if (this.movePointer) {
            const pointer = this.movePointer;
            const angle = Phaser.Math.Angle.Between(
                playerBody.x, playerBody.y,
                pointer.worldX, pointer.worldY
            );
            playerBody.setVelocity(
                Math.cos(angle) * this.playerSpeed,
                Math.sin(angle) * this.playerSpeed
            );
            playerEmojiBody.setVelocity(
                Math.cos(angle) * this.playerSpeed,
                Math.sin(angle) * this.playerSpeed
            );
        }
        
        // Keep emoji on top of player circle
        this.playerEmoji.x = this.player.x;
        this.playerEmoji.y = this.player.y;
    }
}

const FindEquation = () => {
    const gameRef = useRef(null);
    const [musicEnabled, setMusicEnabled] = useState(true);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const gameWidth = isMobile ? Math.min(800, window.innerWidth * 0.8) : 800;
        const gameHeight = isMobile ? Math.min(600, window.innerHeight * 0.8) : 600;

        const config = {
            type: Phaser.AUTO,
            parent: 'game-container-for-find-equation',
            width: gameWidth,
            height: gameHeight,
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0 },
                    debug: false
                }
            },
            scene: GameScene,
            scale: {
                mode: Phaser.Scale.FIT,
                autoCenter: Phaser.Scale.CENTER_BOTH,
                width: gameWidth,
                height: gameHeight
            },
            audio: {
                disableWebAudio: false,
                noAudio: false
            },
            musicEnabled: musicEnabled
        };

        // Destroy previous game if it exists (so toggling music re-creates if necessary)
        if (gameRef.current) {
            try { gameRef.current.destroy(true); } catch (e) {}
            gameRef.current = null;
        }

        gameRef.current = new Phaser.Game(config);

        return () => {
            if (gameRef.current) {
                try { gameRef.current.destroy(true); } catch (e) { console.warn(e); }
                gameRef.current = null;
            }
        };
    }, [musicEnabled, isMobile]);

    const toggleMusic = () => {
        const newEnabled = !musicEnabled;
        setMusicEnabled(newEnabled);

        // Update music state in the game if it's running
        if (gameRef.current) {
            try {
                // Get the running scene by its key
                const scene = gameRef.current.scene && gameRef.current.scene.get && gameRef.current.scene.get('GameScene');
                if (scene && typeof scene.setMusicEnabled === 'function') {
                    scene.setMusicEnabled(newEnabled);
                }
            } catch (e) {
                console.warn('Could not toggle music in scene:', e);
            }
        }
    };

    return (
        <div 
            className="game-wrapper-for-find-equation"
            style={{ 
                backgroundImage: `url(${backgroundImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}
        >
            <div className="game-header">
                <h1 className="game-title">Find the Equation</h1>
                <div className="game-controls">
                    <Link to="/" className="home-link">
                        <button className="home-button">🏠</button>
                    </Link>
                    <button className="music-button" onClick={toggleMusic}>
                        {musicEnabled ? '🔇 Mute' : '🔊 Sound'}
                    </button>
                </div>
            </div>

            <div id="game-container-for-find-equation" className="game-container-for-find-equation" />
        </div>
    );
};

export default FindEquation;
