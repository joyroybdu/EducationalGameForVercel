import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { Link } from 'react-router-dom';
import './FindWord.css';
import correctSfx from "./correct.mp3";
import wrongSfx from "./wrong.mp3";
import backgroundMp3 from "./background.mp3";
import backgroundImage from "./background.png";

class WordGameScene extends Phaser.Scene {
    constructor(reactHandlers) {
        super('WordGameScene');
        this.reactHandlers = reactHandlers;
        this.player = null;
        this.currentWord = null;
        this.score = 0;
        this.questionText = null;
        this.cursors = null;
        this.wordGroup = null;
        this.movePointer = null;
        this.playerSpeed = 200;
        this.isMusicPlaying = true;
        this.bgMusic = null;
        this.isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        this.joystick = null;
        this.joyCircle = null;
        this.joyThumb = null;
        this.joystickPointerId = null;

            this.wordData = [
    { prompt: "Find for'A'", answer: "APPLE" },
    { prompt: "Find for'A'", answer: "ANT" },
    { prompt: "Find for'A'", answer: "AQUARIUM" },
    { prompt: "Find for'B'", answer: "BALL" },
    { prompt: "Find for'B'", answer: "BIRD" },
    { prompt: "Find for'B'", answer: "BUS" },
    { prompt: "Find for'C'", answer: "CAT" },
    { prompt: "Find for'C'", answer: "CAR" },
    { prompt: "Find for'C'", answer: "CAKE" },
    { prompt: "Find for'D'", answer: "DOG" },
    { prompt: "Find for'D'", answer: "DUCK" },
    { prompt: "Find for'D'", answer: "DESK" },
    { prompt: "Find for'E'", answer: "EGG" },
    { prompt: "Find for'E'", answer: "EAGLE" },
    { prompt: "Find for'E'", answer: "EAR" },
    { prompt: "Find for'F'", answer: "FISH" },
    { prompt: "Find for'F'", answer: "FROG" },
    { prompt: "Find for'F'", answer: "FAN" },
    { prompt: "Find for'G'", answer: "GIRAFFE" },
    { prompt: "Find for'G'", answer: "GOAT" },
    { prompt: "Find for'G'", answer: "GRASS" },
    { prompt: "Find for'H'", answer: "HAT" },
    { prompt: "Find for'H'", answer: "HORSE" },
    { prompt: "Find for'H'", answer: "HOUSE" },
    { prompt: "Find for'I'", answer: "ICE" },
    { prompt: "Find for'I'", answer: "IGLOO" },
    { prompt: "Find for'I'", answer: "INK" },
    { prompt: "Find for'J'", answer: "JUG" },
    { prompt: "Find for'J'", answer: "JELLY" },
    { prompt: "Find for'J'", answer: "JACKET" },
    { prompt: "Find for'K'", answer: "KITE" },
    { prompt: "Find for'K'", answer: "KEY" },
    { prompt: "Find for'K'", answer: "KANGAROO" },
    { prompt: "Find for'L'", answer: "LION" },
    { prompt: "Find for'L'", answer: "LEAF" },
    { prompt: "Find for'L'", answer: "LAMP" },
    { prompt: "Find for'M'", answer: "MOON" },
    { prompt: "Find for'M'", answer: "MILK" },
    { prompt: "Find for'M'", answer: "MOUSE" },
    { prompt: "Find for'N'", answer: "NET" },
    { prompt: "Find for'N'", answer: "NEST" },
    { prompt: "Find for'N'", answer: "NOSE" },
    { prompt: "Find for'O'", answer: "ORANGE" },
    { prompt: "Find for'O'", answer: "OWL" },
    { prompt: "Find for'O'", answer: "OX" },
    { prompt: "Find for'P'", answer: "PIG" },
    { prompt: "Find for'P'", answer: "PEN" },
    { prompt: "Find for'P'", answer: "PANDA" },
    { prompt: "Find for'Q'", answer: "QUEEN" },
    { prompt: "Find for'Q'", answer: "QUILT" },
    { prompt: "Find for'Q'", answer: "QUACK" },
    { prompt: "Find for'R'", answer: "ROBOT" },
    { prompt: "Find for'R'", answer: "RING" },
    { prompt: "Find for'R'", answer: "RABBIT" },
    { prompt: "Find for'S'", answer: "SUN" },
    { prompt: "Find for'S'", answer: "STAR" },
    { prompt: "Find for'S'", answer: "SHOE" },
    { prompt: "Find for'T'", answer: "TREE" },
    { prompt: "Find for'T'", answer: "TABLE" },
    { prompt: "Find for'T'", answer: "TRAIN" },
    { prompt: "Find for'U'", answer: "UMBRELLA" },
    { prompt: "Find for'U'", answer: "UNIFORM" },
    { prompt: "Find for'U'", answer: "UP" },
    { prompt: "Find for'V'", answer: "VAN" },
    { prompt: "Find for'V'", answer: "VASE" },
    { prompt: "Find for'V'", answer: "VIOLIN" },
    { prompt: "Find for'W'", answer: "WATER" },
    { prompt: "Find for'W'", answer: "WOLF" },
    { prompt: "Find for'W'", answer: "WHALE" },
    { prompt: "Find for'X'", answer: "XYLOPHONE" },
    { prompt: "Find for'X'", answer: "X-RAY" },
    { prompt: "Find for'Y'", answer: "YOYO" },
    { prompt: "Find for'Y'", answer: "YARN" },
    { prompt: "Find for'Y'", answer: "YAK" },
    { prompt: "Find for'Z'", answer: "ZOO" },
    { prompt: "Find for'Z'", answer: "ZEBRA" },
    { prompt: "Find for'Z'", answer: "ZIP" },
];

        this.wrongWords = [
            "BOOK", "HAT", "SPOON", "CHAIR", "TABLE", "BED", "SOFA", "TOY", "BOX", "TIGER",
            "PENGUIN", "TURTLE", "BEE", "SPIDER", "CLOWN", "SOCCER", "BASKEBALL", "GUITAR",
            "DRUM", "PIANO", "MONKEY", "PANDA", "GLOBE", "MAP", "PLANE", "BOAT", "BIKE",
            "TRUCK", "SOCKS", "GLOVES", "SCARF", "SHORTS", "PANTS", "SHOES", "SWIM", "JUMP",
            "RUN", "WALK", "SIT", "STAND", "PLAY", "READ", "WRITE", "DRAW", "PAINT", "SING"
        ];
    }

    preload() {
        this.load.audio("correct", correctSfx);
        this.load.audio("wrong", wrongSfx);
        this.load.audio("bg_music", backgroundMp3);
        this.load.image('background', backgroundImage);
    }

    create() {
        this.cameras.main.setBackgroundColor('#2d3436');
        this.add.image(this.cameras.main.centerX, this.cameras.main.centerY, 'background').setOrigin(0.5).setAlpha(0.2);

        try {
            this.correctSound = this.sound.add('correct');
            this.wrongSound = this.sound.add('wrong');
            this.bgMusic = this.sound.add('bg_music', { loop: true });
        } catch (error) {
            console.warn('Audio failed to load:', error);
            this.correctSound = { play: () => {} };
            this.wrongSound = { play: () => {} };
            this.bgMusic = { play: () => {}, pause: () => {}, isPlaying: false };
        }

        this.reactHandlers.setToggleMusic(this.toggleMusic.bind(this));
        if (!this.bgMusic.isPlaying) {
            this.bgMusic.play();
        }

        this.player = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            '😸',
            {
                fontSize: '48px',
                backgroundColor: '#0984e3',
            
                padding: { x: 10, y: 10 }
            }
        ).setOrigin(0.5);

        this.physics.world.setBounds(0, 0, this.cameras.main.width, this.cameras.main.height);
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        this.player.setInteractive({ pixelPerfect: true });
        this.wordGroup = this.physics.add.group();

        this.cursors = this.input.keyboard.createCursorKeys();

        this.input.on('pointerdown', (pointer) => {
            if (this.isTouchDevice) {
                if (pointer.x < this.cameras.main.width / 2) {
                    this.createJoystick(pointer.x, pointer.y);
                    this.joystickPointerId = pointer.pointerId;
                } else {
                    this.checkWordTouch(pointer);
                }
            } else {
                this.checkWordTouch(pointer);
            }
        });
        
        this.input.on('pointermove', (pointer) => {
            if (this.isTouchDevice && this.joystickPointerId === pointer.pointerId) {
                this.updateJoystick(pointer);
            }
        });

        this.input.on('pointerup', (pointer) => {
            if (this.isTouchDevice && this.joystickPointerId === pointer.pointerId) {
                this.destroyJoystick();
                this.joystickPointerId = null;
            }
        });

        this.generateQuestion();
        this.physics.add.overlap(this.player, this.wordGroup, this.collectWord, null, this);
    }

    createJoystick(x, y) {
        if (!this.joystick) {
            this.joyCircle = this.add.circle(x, y, 60, 0x555555, 0.5).setStrokeStyle(4, 0xaaaaaa, 0.8).setScrollFactor(0);
            this.joyThumb = this.add.circle(x, y, 30, 0xaaaaaa, 0.8).setStrokeStyle(4, 0xcccccc, 1).setScrollFactor(0);
            this.joystick = {
                circle: this.joyCircle,
                thumb: this.joyThumb,
                baseX: x,
                baseY: y,
                distance: 60,
            };
        }
    }

    updateJoystick(pointer) {
        if (!this.joystick) return;
        const dist = Phaser.Math.Distance.Between(this.joystick.baseX, this.joystick.baseY, pointer.x, pointer.y);
        const angle = Phaser.Math.Angle.Between(this.joystick.baseX, this.joystick.baseY, pointer.x, pointer.y);

        if (dist > this.joystick.distance) {
            this.joyThumb.x = this.joystick.baseX + Math.cos(angle) * this.joystick.distance;
            this.joyThumb.y = this.joystick.baseY + Math.sin(angle) * this.joystick.distance;
        } else {
            this.joyThumb.x = pointer.x;
            this.joyThumb.y = pointer.y;
        }

        this.player.body.setVelocity(
            Math.cos(angle) * this.playerSpeed,
            Math.sin(angle) * this.playerSpeed
        );
    }

    destroyJoystick() {
        if (this.joystick) {
            this.joystick.circle.destroy();
            this.joystick.thumb.destroy();
            this.joystick = null;
        }
    }

    toggleMusic() {
        if (this.bgMusic.isPlaying) {
            this.bgMusic.pause();
            this.isMusicPlaying = false;
        } else {
            this.bgMusic.resume();
            this.isMusicPlaying = true;
        }
    }

    checkWordTouch(pointer) {
        this.wordGroup.getChildren().forEach(word => {
            if (word.getBounds().contains(pointer.worldX, pointer.worldY)) {
                this.collectWord(this.player, word);
            }
        });
    }

    generateQuestion() {
        const previousWord = this.currentWord;
        do {
            this.currentWord = Phaser.Utils.Array.GetRandom(this.wordData);
        } while (this.wordData.length > 1 && this.currentWord === previousWord);
        
        this.reactHandlers.setQuestion(this.currentWord.prompt);
        this.spawnWords();
    }

    spawnWords() {
        this.wordGroup.clear(true, true);
        const words = [this.currentWord.answer];
        while (words.length < 4) {
            let wrongWord;
            do {
                wrongWord = Phaser.Utils.Array.GetRandom(this.wrongWords);
            } while (words.includes(wrongWord) || wrongWord === this.currentWord.answer);
            words.push(wrongWord);
        }
        words.sort(() => Math.random() - 0.5);

        words.forEach((word) => {
            const x = Phaser.Math.Between(100, this.cameras.main.width - 100);
            const y = Phaser.Math.Between(100, this.cameras.main.height - 100);
            const textObject = this.add.text(x, y, word, {
                fontSize: '32px',
                color: '#ffffff',
                backgroundColor: '#00b894',
                padding: { x: 15, y: 10 },
                borderRadius: 10
            })
            .setOrigin(0.5)
            .setInteractive();

            this.physics.add.existing(textObject);
            textObject.body.setCollideWorldBounds(true);
            textObject.body.setBounce(0.8);
            textObject.body.setDrag(100, 100);
            textObject.isCorrect = word === this.currentWord.answer;
            this.wordGroup.add(textObject);
        });
    }

    collectWord(player, word) {
        if (!word.active) return;
        if (word.isCorrect) {
            try { this.correctSound.play(); } catch (e) { console.warn('Could not play sound:', e); }
            word.destroy();
            this.score += 10;
            this.reactHandlers.setScore(this.score);
            this.generateQuestion();
        } else {
            try { this.wrongSound.play(); } catch (e) { console.warn('Could not play sound:', e); }
            word.setColor('#ff0000');
            word.setBackgroundColor('#d63031');
            const angle = Phaser.Math.Angle.BetweenPoints(player, word);
            const force = 300;
            word.body.setVelocity(
                Math.cos(angle) * force,
                Math.sin(angle) * force
            );
            this.time.delayedCall(1000, () => {
                if (word.active) {
                    word.setColor('#ffffff');
                    word.setBackgroundColor('#00b894');
                }
            });
        }
    }

    update() {
        const playerBody = this.player.body;
        playerBody.setVelocity(0);
        if (this.cursors.left.isDown) {
            playerBody.setVelocityX(-this.playerSpeed);
        } else if (this.cursors.right.isDown) {
            playerBody.setVelocityX(this.playerSpeed);
        }
        if (this.cursors.up.isDown) {
            playerBody.setVelocityY(-this.playerSpeed);
        } else if (this.cursors.down.isDown) {
            playerBody.setVelocityY(this.playerSpeed);
        }

        if (this.isTouchDevice && this.joystick) {
            return;
        }

        if (this.input.activePointer.isDown) {
            const pointer = this.input.activePointer;
            if (pointer.x > this.cameras.main.width / 2 || !this.isTouchDevice) {
                this.physics.moveToObject(this.player, pointer, this.playerSpeed);
            }
        } else {
            if (!this.cursors.left.isDown && !this.cursors.right.isDown && !this.cursors.up.isDown && !this.cursors.down.isDown) {
                playerBody.setVelocity(0);
            }
        }
    }
}

const FindWord = () => {
    const gameRef = useRef(null);
    const [score, setScore] = useState(0);
    const [question, setQuestion] = useState('');
    const [isMusicOn, setIsMusicOn] = useState(true);
    const musicToggleRef = useRef(null);

    const reactHandlers = {
        setScore,
        setQuestion,
        setToggleMusic: (toggleFunction) => {
            musicToggleRef.current = toggleFunction;
        },
    };

    const handleMusicToggle = () => {
        if (musicToggleRef.current) {
            musicToggleRef.current();
            setIsMusicOn(prev => !prev);
        }
    };

    useEffect(() => {
        const config = {
            type: Phaser.AUTO,
            parent: 'game-container-for-find-word',
            width: '100%',
            height: '100%',
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0 },
                    debug: false
                }
            },
            scene: new WordGameScene(reactHandlers),
            scale: {
                mode: Phaser.Scale.RESIZE,
                autoCenter: Phaser.Scale.CENTER_BOTH
            },
            audio: {
                disableWebAudio: false,
                noAudio: false
            }
        };

        gameRef.current = new Phaser.Game(config);

        return () => {
            if (gameRef.current) {
                gameRef.current.destroy(true);
            }
        };
    }, []);

    return (
        <div className="game-wrapper-for-find-word">
            <div className="game-ui-container">
                <div className="game-header">
                    <h1 className="game-title">Find the Word 📖</h1>
                    <div className="game-controls">
                        <button className="music-button" onClick={handleMusicToggle}>
                            {isMusicOn ? '🎵' : '🔇'}
                        </button>
                        <Link to="/" className="home-link">
                            <button className="home-button">
                                🏠 
                            </button>
                        </Link>
                    </div>
                </div>
                <div className="game-info">
                    <p className="game-info-text">Score: {score}</p>
                    <h2 className="game-info-text question-text">{question}</h2>
                </div>
            </div>
            <div id="game-container-for-find-word" className="game-container-for-find-word" />
        </div>
    );
};

export default FindWord;