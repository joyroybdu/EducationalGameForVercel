import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import './FEBangla.css';
import correctSfx from "./correct.mp3";
import wrongSfx from "./wrong.mp3";
import backgroundMusic from "./background.mp3"; // Add your background music file
import backgroundImage from "./bgpic.png"; // Add your background image file

import { Link } from 'react-router-dom';
 
// Function to convert a number to a string with Bengali numerals
function convertToBengaliNumerals(number) {
    const bengaliNumerals = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return number.toString().split('').map(digit => bengaliNumerals[digit]).join('');
}

class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.player = null;
        this.playerCircle = null;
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
        this.colorTween = null;
    }

    preload() {
        this.load.audio("correct", correctSfx);
        this.load.audio("wrong", wrongSfx);
        this.load.audio("backgroundMusic", backgroundMusic);
        this.load.image("background", backgroundImage);
    }

    create() {
        // Set background image
        this.add.image(this.cameras.main.centerX, this.cameras.main.centerY, "background")
            .setDisplaySize(this.cameras.main.width, this.cameras.main.height);

        // Create game elements
        try {
            this.correctSound = this.sound.add('correct');
            this.wrongSound = this.sound.add('wrong');
            this.backgroundMusic = this.sound.add('backgroundMusic', { loop: true, volume: 0.5 });
            
            // Start background music if enabled
            if (this.game.config.musicEnabled) {
                this.backgroundMusic.play();
            }
        } catch (error) {
            console.warn('Audio failed to load:', error);
            this.correctSound = { play: () => { } };
            this.wrongSound = { play: () => { } };
            this.backgroundMusic = { play: () => {}, stop: () => {}, pause: () => {} };
        }

        // Create player as a circle with color changing effect
        this.playerCircle = this.add.circle(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            30,
            0x0984e3
        ).setOrigin(0.5);

        // Add player emoji
        this.player = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            '😸',
            {
                fontSize: this.cameras.main.width < 768 ? '24px' : '32px',
            }
        ).setOrigin(0.5);

        // Set up physics
        this.physics.world.setBounds(0, 0, this.cameras.main.width, this.cameras.main.height);
        this.physics.add.existing(this.playerCircle);
        this.playerCircle.body.setCollideWorldBounds(true);
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);

        // Create number group
        this.numberGroup = this.physics.add.group();

        // Check if mobile device
        const isMobile = this.cameras.main.width < 768;

        // Score display - fixed position
        this.scoreText = this.add.text(
            isMobile ? 10 : 20, 
            20, 
            'স্কোর: ০', 
            {
                fontSize: isMobile ? '16px' : '24px',
                color: '#ffffff',
                backgroundColor: '#000000',
                padding: { x: 10, y: 5 }
            }
        ).setScrollFactor(0).setDepth(1000);

        // Question display - fixed position
        this.questionText = this.add.text(
            isMobile ? this.cameras.main.width - 10 : this.cameras.main.centerX,
            20,
            '',
            {
                fontSize: isMobile ? '14px' : '20px',
                color: '#ffffff',
                backgroundColor: '#000000',
                padding: { x: 10, y: 5 }
            }
        ).setScrollFactor(0).setDepth(1000);

        if (isMobile) {
            this.questionText.setOrigin(1, 0); // Right align on mobile
        } else {
            this.questionText.setOrigin(0.5, 0); // Center on desktop
        }

        // Keyboard controls
        this.cursors = this.input.keyboard.createCursorKeys();

        // Create virtual joystick for touch devices
        if (this.sys.game.device.os.android || this.sys.game.device.os.iOS || isMobile) {
            this.createVirtualJoystick();
        }

        // Touch controls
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
        this.physics.add.overlap(this.playerCircle, this.numberGroup, this.collectNumber, null, this);
        
        // Handle window resize
        this.scale.on('resize', this.resize, this);
        
        // Start color changing animation for player
        this.startPlayerColorAnimation();
    }

    startPlayerColorAnimation() {
        const colors = [0x0984e3, 0xff6b6b, 0x48dbfb, 0x1dd1a1, 0xfeca57, 0xff9ff3];
        let currentColorIndex = 0;
        
        this.colorTween = this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: 2000,
            repeat: -1,
            onUpdate: (tween) => {
                const value = tween.getValue();
                const nextColorIndex = (currentColorIndex + 1) % colors.length;
                const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                    Phaser.Display.Color.IntegerToColor(colors[currentColorIndex]),
                    Phaser.Display.Color.IntegerToColor(colors[nextColorIndex]),
                    1,
                    value
                );
                
                this.playerCircle.setFillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
                
                if (value === 1) {
                    currentColorIndex = nextColorIndex;
                }
            }
        });
    }

    createVirtualJoystick() {
        // Create joystick base
        const baseRadius = Math.min(40, this.cameras.main.width * 0.08);
        const base = this.add.circle(
            baseRadius + 10, 
            this.cameras.main.height - baseRadius - 10, 
            baseRadius, 
            0x888888, 
            0.5
        ).setScrollFactor(0).setDepth(1000);
        
        // Create joystick thumb
        const thumbRadius = Math.min(20, this.cameras.main.width * 0.04);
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
        
        // Update background
        const bg = this.children.getChildren().find(child => child.texture && child.texture.key === 'background');
        if (bg) {
            bg.setDisplaySize(width, height);
            bg.setPosition(width / 2, height / 2);
        }
        
        // Check if mobile device
        const isMobile = width < 768;
        
        // Update UI elements
        this.scoreText.setStyle({ fontSize: isMobile ? '16px' : '24px' });
        this.questionText.setStyle({ fontSize: isMobile ? '14px' : '20px' });
        
        if (isMobile) {
            this.scoreText.setPosition(10, 20);
            this.questionText.setPosition(width - 10, 20);
            this.questionText.setOrigin(1, 0); // Right align
        } else {
            this.scoreText.setPosition(20, 20);
            this.questionText.setPosition(width / 2, 20);
            this.questionText.setOrigin(0.5, 0); // Center
        }
        
        // Update player position and size
        this.playerCircle.setPosition(width / 2, height / 2);
        this.player.setPosition(width / 2, height / 2);
        this.player.setStyle({ fontSize: isMobile ? '24px' : '32px' });
        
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
                this.collectNumber(this.playerCircle, number);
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
            text: `${convertToBengaliNumerals(num1)} ${operation} ${convertToBengaliNumerals(num2)} = ?`,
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

            // Create number as a circle with color changing effect
            const numberCircle = this.add.circle(x, y, 30, this.getRandomColor())
                .setOrigin(0.5)
                .setInteractive();
                
            // Add number text
            const numberText = this.add.text(x, y, convertToBengaliNumerals(answer), {
                fontSize: this.cameras.main.width < 768 ? '20px' : '24px',
                color: '#ffffff',
                fontWeight: 'bold'
            }).setOrigin(0.5);

            this.physics.add.existing(numberCircle);
            this.physics.add.existing(numberText);
            
            numberCircle.body.setCollideWorldBounds(true);
            numberCircle.body.setBounce(0.8);
            numberCircle.body.setDrag(100, 100);
            numberText.body.setCollideWorldBounds(true);
            numberText.body.setBounce(0.8);
            numberText.body.setDrag(100, 100);
            
            numberCircle.isCorrect = answer === this.currentQuestion.answer;
            numberCircle.numberText = numberText;
            numberCircle.answer = answer;
            
            // Add color changing animation to numbers
            this.startNumberColorAnimation(numberCircle);
            
            this.numberGroup.add(numberCircle);
            this.numberGroup.add(numberText);
        });
    }

    startNumberColorAnimation(numberCircle) {
        const colors = [0x00b894, 0xff6b6b, 0x48dbfb, 0x1dd1a1, 0xfeca57, 0xff9ff3, 0x54a0ff, 0x5f27cd];
        let currentColorIndex = Math.floor(Math.random() * colors.length);
        
        this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: 2000,
            repeat: -1,
            onUpdate: (tween) => {
                const value = tween.getValue();
                const nextColorIndex = (currentColorIndex + 1) % colors.length;
                const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                    Phaser.Display.Color.IntegerToColor(colors[currentColorIndex]),
                    Phaser.Display.Color.IntegerToColor(colors[nextColorIndex]),
                    1,
                    value
                );
                
                numberCircle.setFillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
                
                if (value === 1) {
                    currentColorIndex = nextColorIndex;
                }
            }
        });
    }

    getRandomColor() {
        const colors = [
            0x00b894, 0xff6b6b, 0x48dbfb, 0x1dd1a1, 
            0xfeca57, 0xff9ff3, 0x54a0ff, 0x5f27cd
        ];
        return Phaser.Utils.Array.GetRandom(colors);
    }

    collectNumber(player, number) {
        if (number.isCorrect) {
            try {
                this.correctSound.play();
            } catch (e) {
                console.warn('Could not play sound:', e);
            }
            number.destroy();
            if (number.numberText) number.numberText.destroy();
            this.score += 10;
            this.scoreText.setText(`স্কোর: ${convertToBengaliNumerals(this.score)}`);
            this.generateQuestion();
        } else {
            try {
                this.wrongSound.play();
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
        const playerBody = this.playerCircle.body;
        const playerTextBody = this.player.body;
        
        playerBody.setVelocity(0);
        playerTextBody.setVelocity(0);
        
        // Keyboard controls
        if (this.cursors.left.isDown) {
            playerBody.setVelocityX(-this.playerSpeed);
            playerTextBody.setVelocityX(-this.playerSpeed);
        } else if (this.cursors.right.isDown) {
            playerBody.setVelocityX(this.playerSpeed);
            playerTextBody.setVelocityX(this.playerSpeed);
        }
        if (this.cursors.up.isDown) {
            playerBody.setVelocityY(-this.playerSpeed);
            playerTextBody.setVelocityY(-this.playerSpeed);
        } else if (this.cursors.down.isDown) {
            playerBody.setVelocityY(this.playerSpeed);
            playerTextBody.setVelocityY(this.playerSpeed);
        }
        
        // Joystick controls
        if (this.joystick && this.joystick.active) {
            playerBody.setVelocity(
                this.joystick.vector.x * this.playerSpeed,
                this.joystick.vector.y * this.playerSpeed
            );
            playerTextBody.setVelocity(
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
            playerTextBody.setVelocity(
                Math.cos(angle) * this.playerSpeed,
                Math.sin(angle) * this.playerSpeed
            );
        }
        
        // Keep player text on top of player circle
        this.player.x = this.playerCircle.x;
        this.player.y = this.playerCircle.y;
    }
}

const FEBangla = () => {
    const gameRef = useRef(null);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [musicEnabled, setMusicEnabled] = useState(true);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const gameWidth = isMobile ? Math.min(800, window.innerWidth * 0.8) : Math.min(1000, window.innerWidth * 0.8);
        const gameHeight = isMobile ? Math.min(600, window.innerHeight * 0.8) : Math.min(700, window.innerHeight * 0.8);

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

        gameRef.current = new Phaser.Game(config);

        return () => {
            if (gameRef.current) {
                gameRef.current.destroy(true);
            }
        };
    }, [isMobile, musicEnabled]);

    const toggleMusic = () => {
        setMusicEnabled(!musicEnabled);
        
        // Update music state in the game if it's running
        if (gameRef.current && gameRef.current.scene && gameRef.current.scene.scenes.length > 0) {
            const scene = gameRef.current.scene.scenes[0];
            if (scene.backgroundMusic) {
                if (musicEnabled) {
                    scene.backgroundMusic.pause();
                } else {
                    scene.backgroundMusic.resume();
                }
            }
        }
    };

    return (
        <div className="game-wrapper-for-find-equation">
            <div className="game-header">
                <h1 className="game-title">সঠিক উত্তরটি খুঁজো</h1>
                <div className="game-controls">
                    <Link to="/" className="home-link">
                        <button className="home-button">
                            🏠 
                        </button>
                    </Link>
                    <button className="music-button" onClick={toggleMusic}>
                        {musicEnabled ? '🔇 মিউট' : '🔊 সাউন্ড'}
                    </button>
                </div>
            </div>
            <div className="game-content">
                <div id="game-container-for-find-equation" className="game-container-for-find-equation" />
            </div>
        </div>
    );
};

export default FEBangla;