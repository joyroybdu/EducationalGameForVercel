import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import './FindWord.css';
import correctSfx from "./correct.mp3";
import wrongSfx from "./wrong.mp3";
import bgMusic from "./background.mp3";
import backgroundImage from "./background.png";

import { Link } from 'react-router-dom';

class WordGameScene extends Phaser.Scene {
    constructor() {
        super('WordGameScene');
        this.player = null;
        this.currentWord = null;
        this.score = 0;
        this.scoreText = null;
        this.questionText = null;
        this.cursors = null;
        this.wordGroup = null;
        this.playerSpeed = 200;
        this.backgroundMusic = null;
        this.musicIcon = null;
        this.musicPlaying = true;
        this.playerTween = null;

        // Virtual Joystick properties
        this.isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        this.joystick = null;
        this.joystickBase = null;
        this.joystickThumb = null;

        this.wordData = [
            { prompt: "'অ' দিয়ে শব্দ খুঁজুন", answer: "অলি" },
            { prompt: "'অ' দিয়ে শব্দ খুঁজুন", answer: "অজগর" },
            { prompt: "'অ' দিয়ে শব্দ খুঁজুন", answer: "অশ্ব" },
            { prompt: "'আ' দিয়ে শব্দ খুঁজুন", answer: "আম" },
            { prompt: "'আ' দিয়ে শব্দ খুঁজুন", answer: "আকাশ" },
            { prompt: "'আ' দিয়ে শব্দ খুঁজুন", answer: "আইসক্রিম" },
            { prompt: "'ই' দিয়ে শব্দ খুঁজুন", answer: "ইঁদুর" },
            { prompt: "'ই' দিয়ে শব্দ খুঁজুন", answer: "ইঁট" },
            { prompt: "'ই' দিয়ে শব্দ খুঁজুন", answer: "ইলিশ" },
            { prompt: "'ঈ' দিয়ে শব্দ খুঁজুন", answer: "ঈগল" },
            { prompt: "'ঊ' দিয়ে শব্দ খুঁজুন", answer: "উট" },
            { prompt: "'ঊ' দিয়ে শব্দ খুঁজুন", answer: "উষা" },
            { prompt: "'ক' দিয়ে শব্দ খুঁজুন", answer: "কলম" },
            { prompt: "'ক' দিয়ে শব্দ খুঁজুন", answer: "কলা" },
            { prompt: "'ক' দিয়ে শব্দ খুঁজুন", answer: "কমলা" },
            { prompt: "'খ' দিয়ে শব্দ খুঁজুন", answer: "খাতা" },
            { prompt: "'খ' দিয়ে শব্দ খুঁজুন", answer: "খেলনা" },
            { prompt: "'খ' দিয়ে শব্দ খুঁজুন", answer: "খাবার" },
            { prompt: "'গ' দিয়ে শব্দ খুঁজুন", answer: "গরু" },
            { prompt: "'গ' দিয়ে শব্দ খুঁজুন", answer: "গাড়ি" },
            { prompt: "'গ' দিয়ে শব্দ খুঁজুন", answer: "গোলাপ" },
            { prompt: "'ঘ' দিয়ে শব্দ খুঁজুন", answer: "ঘড়ি" },
            { prompt: "'ঘ' দিয়ে শব্দ খুঁজুন", answer: "ঘোড়া" },
            { prompt: "'ঘ' দিয়ে শব্দ খুঁজুন", answer: "ঘর" },
            { prompt: "'চ' দিয়ে শব্দ খুঁজুন", answer: "চাঁদ" },
            { prompt: "'চ' দিয়ে শব্দ খুঁজুন", answer: "চাকা" },
            { prompt: "'চ' দিয়ে শব্দ খুঁজুন", answer: "চাবি" },
            { prompt: "'ছ' দিয়ে শব্দ খুঁজুন", answer: "ছাতা" },
            { prompt: "'ছ' দিয়ে শব্দ খুঁজুন", answer: "ছবি" },
            { prompt: "'জ' দিয়ে শব্দ খুঁজুন", answer: "জল" },
            { prompt: "'জ' দিয়ে শব্দ খুঁজুন", answer: "জুতা" },
            { prompt: "'প' দিয়ে শব্দ খুঁজুন", answer: "পাখি" },
            { prompt: "'প' দিয়ে শব্দ খুঁজুন", answer: "পুতুল" },
            { prompt: "'প' দিয়ে শব্দ খুঁজুন", answer: "পেন্সিল" },
            { prompt: "'ব' দিয়ে শব্দ খুঁজুন", answer: "বই" },
            { prompt: "'ব' দিয়ে শব্দ খুঁজুন", answer: "বাঘ" },
            { prompt: "'ব' দিয়ে শব্দ খুঁজুন", answer: "বাবা" },
            { prompt: "'ম' দিয়ে শব্দ খুঁজুন", answer: "মাছ" },
            { prompt: "'ম' দিয়ে শব্দ খুঁজুন", answer: "মাথা" },
            { prompt: "'ম' দিয়ে শব্দ খুঁজুন", answer: "মা" },
            { prompt: "'হ' দিয়ে শব্দ খুঁজুন", answer: "হাঁস" },
            { prompt: "'হ' দিয়ে শব্দ খুঁজুন", answer: "হাতি" },
            { prompt: "'হ' দিয়ে শব্দ খুঁজুন", answer: "হাত" },
            { prompt: "'শ' দিয়ে শব্দ খুঁজুন", answer: "শাপলা" },
            { prompt: "'শ' দিয়ে শব্দ খুঁজুন", answer: "শহর" },
            { prompt: "'স' দিয়ে শব্দ খুঁজুন", answer: "সূর্য" },
            { prompt: "'স' দিয়ে শব্দ খুঁজুন", answer: "সাপ" },
            { prompt: "'স' দিয়ে শব্দ খুঁজুন", answer: "সোনা" },
        ];

        this.wrongWords = [
            "কচ্ছপ", "কুকুর", "বিড়াল", "বেজি", "ময়ূর", "ফুল", "পাতা", "গাছ", "নদী", "রাস্তা",
            "চাদর", "বালিশ", "বিস্কুট", "দুধ", "পানি", "খেলতে", "নাচতে", "গাইতে", "লেখা", "পড়া",
            "ঘুম", "জলদি", "আস্তে", "বড়", "ছোট", "গরম", "ঠান্ডা", "কঠিন", "সহজ", "সুন্দর"
        ];
    }

    preload() {
        this.load.audio("correct", correctSfx);
        this.load.audio("wrong", wrongSfx);
        this.load.audio("backgroundMusic", bgMusic);
        this.load.image("background", backgroundImage);
    }

    create() {
        this.add.image(this.cameras.main.centerX, this.cameras.main.centerY, "background")
            .setDisplaySize(this.cameras.main.width, this.cameras.main.height);

        try {
            this.correctSound = this.sound.add('correct');
            this.wrongSound = this.sound.add('wrong');
            this.backgroundMusic = this.sound.add('backgroundMusic', { loop: true, volume: 0.5 });
            this.backgroundMusic.play();
        } catch (error) {
            console.warn('Audio failed to load:', error);
            this.correctSound = { play: () => { } };
            this.wrongSound = { play: () => { } };
            this.backgroundMusic = { play: () => { }, stop: () => { }, paused: false };
        }

        this.player = this.add.circle(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            30,
            0x0984e3
        ).setDepth(1);

        this.playerText = this.add.text(
            this.player.x,
            this.player.y,
            '😸',
            { fontSize: '32px' }
        ).setOrigin(0.5).setDepth(2);

        this.playerTween = this.tweens.add({
            targets: this.player,
            fillColor: { from: 0x0984e3, to: 0x00cec9 },
            duration: 1000,
            yoyo: true,
            repeat: -1
        });

        this.physics.world.setBounds(0, 0, this.cameras.main.width, this.cameras.main.height);
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        this.wordGroup = this.physics.add.group();

        this.cursors = this.input.keyboard.createCursorKeys();

        // Check if it's a touch device to enable the joystick
        if (this.isTouchDevice) {
            this.createVirtualJoystick();
        }

        this.input.on('pointerdown', (pointer) => {
            if (!this.isTouchDevice) {
                this.checkWordTouch(pointer);
            }
        });

        this.generateQuestion();
        this.physics.add.overlap(this.player, this.wordGroup, this.collectWord, null, this);
    }

    createVirtualJoystick() {
        // Create the base and thumb of the joystick
        this.joystickBase = this.add.circle(0, 0, 60, 0x888888, 0.5).setDepth(10).setVisible(false);
        this.joystickThumb = this.add.circle(0, 0, 30, 0xaaaaaa, 0.8).setDepth(11).setVisible(false);

        let activePointer = null;

        this.input.on('pointerdown', (pointer) => {
            // Only activate if the pointer is on the left half of the screen
            if (pointer.x < this.cameras.main.width / 2) {
                activePointer = pointer;
                this.joystickBase.setPosition(pointer.x, pointer.y).setVisible(true);
                this.joystickThumb.setPosition(pointer.x, pointer.y).setVisible(true);
            }
        });

        this.input.on('pointermove', (pointer) => {
            if (activePointer && pointer.id === activePointer.id) {
                const distance = Phaser.Math.Distance.Between(this.joystickBase.x, this.joystickBase.y, pointer.x, pointer.y);
                const angle = Phaser.Math.Angle.Between(this.joystickBase.x, this.joystickBase.y, pointer.x, pointer.y);
                const maxDistance = 60;
                
                if (distance > maxDistance) {
                    this.joystickThumb.x = this.joystickBase.x + Math.cos(angle) * maxDistance;
                    this.joystickThumb.y = this.joystickBase.y + Math.sin(angle) * maxDistance;
                } else {
                    this.joystickThumb.x = pointer.x;
                    this.joystickThumb.y = pointer.y;
                }
            }
        });

        this.input.on('pointerup', (pointer) => {
            if (activePointer && pointer.id === activePointer.id) {
                activePointer = null;
                this.joystickBase.setVisible(false);
                this.joystickThumb.setVisible(false);
            }
        });

        this.joystick = {
            activePointer: () => activePointer,
            getForce: () => {
                if (!activePointer) return 0;
                return Phaser.Math.Distance.Between(this.joystickBase.x, this.joystickBase.y, this.joystickThumb.x, this.joystickThumb.y) / 60;
            },
            getAngle: () => {
                if (!activePointer) return 0;
                return Phaser.Math.Angle.Between(this.joystickBase.x, this.joystickBase.y, this.joystickThumb.x, this.joystickThumb.y);
            }
        };
    }

    toggleMusic() {
        if (this.musicPlaying) {
            this.backgroundMusic.pause();
            document.getElementById('music-icon').innerText = '🔇';
        } else {
            this.backgroundMusic.resume();
            document.getElementById('music-icon').innerText = '🔊';
        }
        this.musicPlaying = !this.musicPlaying;
    }

    checkWordTouch(pointer) {
        this.wordGroup.getChildren().forEach(word => {
            if (word.getBounds().contains(pointer.worldX, pointer.worldY)) {
                this.collectWord(this.player, word);
            }
        });
    }

    generateQuestion() {
        this.currentWord = Phaser.Utils.Array.GetRandom(this.wordData);
        document.getElementById('question-text').innerText = this.currentWord.prompt;
        document.getElementById('answer-hint').innerText = `শব্দটি: ${this.currentWord.answer.length} অক্ষরের`;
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
                .setOrigin(0.5);

            this.physics.add.existing(textObject);
            textObject.body.setCollideWorldBounds(true);
            textObject.body.setBounce(0.8);
            textObject.body.setDrag(100, 100);
            textObject.isCorrect = word === this.currentWord.answer;
            this.wordGroup.add(textObject);
        });
    }

    collectWord(player, word) {
        if (word.isCorrect) {
            try {
                this.correctSound.play();
            } catch (e) {
                console.warn('Could not play sound:', e);
            }
            word.destroy();
            this.score += 10;
            document.getElementById('score-text').innerText = `Score: ${this.score}`;
            this.generateQuestion();
        } else {
            try {
                this.wrongSound.play();
            } catch (e) {
                console.warn('Could not play sound:', e);
            }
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

        // Keyboard control (for desktop)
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

        // Joystick control (for touch devices)
        if (this.isTouchDevice && this.joystick && this.joystick.activePointer()) {
            const force = this.joystick.getForce();
            const angle = this.joystick.getAngle();
            playerBody.setVelocity(
                Math.cos(angle) * this.playerSpeed * force,
                Math.sin(angle) * this.playerSpeed * force
            );
        }

        // Update player text position to follow the circle
        this.playerText.setPosition(this.player.x, this.player.y);
    }
}

const FindBanglaWord = () => {
    const gameRef = useRef(null);
    const [gameSize, setGameSize] = useState({
        width: window.innerWidth * 0.9,
        height: window.innerHeight * 0.9
    });

    useEffect(() => {
        const handleResize = () => {
            const newSize = {
                width: window.innerWidth * 0.9,
                height: window.innerHeight * 0.9
            };
            setGameSize(newSize);

            if (gameRef.current) {
                gameRef.current.scale.resize(newSize.width, newSize.height);
            }
        };

        window.addEventListener('resize', handleResize);

        const config = {
            type: Phaser.AUTO,
            parent: 'game-container-for-find-word',
            width: gameSize.width,
            height: gameSize.height,
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0 },
                    debug: false
                }
            },
            scene: WordGameScene,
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

        const musicIconElement = document.getElementById('music-icon');
        if (musicIconElement) {
            musicIconElement.onclick = () => {
                const scene = gameRef.current.scene.getScene('WordGameScene');
                if (scene) {
                    scene.toggleMusic();
                }
            };
        }

        return () => {
            if (gameRef.current) {
                gameRef.current.destroy(true);
            }
            window.removeEventListener('resize', handleResize);
        };
    }, [gameSize]);

    return (
        <div className="game-wrapper-for-find-word">
            <div className="game-ui-container">
                <div className="game-header">
                    <h1 className="game-title"></h1>
                    <Link to="/" className="home-link">
                        <button className="home-button">
                            🏠 
                        </button>
                    </Link>
                </div>
                <div className="game-info">
                    <p id="score-text" className="game-info-text">Score: 0</p>
                    <p id="question-text" className="game-info-text"></p>
                    <p id="answer-hint" className="game-info-text"></p>
                    <button id="music-icon" className="music-button">🔊</button>
                </div>
            </div>
            <div id="game-container-for-find-word" className="game-container-for-find-word" />
        </div>
    );
};

export default FindBanglaWord;