import React, { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import backgroundImage from "./assets/soroborno.png";
import basketImage from "./assets/basket.png";
import backgroundMusic from "./assets/background.mp3";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import MoreGamesSection from "../../components/shared/MoreGamesSection";

const Soroborno = () => {
  const navigate = useNavigate();
  const [isMusicOn, setIsMusicOn] = useState(true);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(15);
  const gameRef = useRef(null);

  const toggleMusic = () => {
    setIsMusicOn((prevIsMusicOn) => {
      const newIsMusicOn = !prevIsMusicOn;
      if (window.phaserMusic) {
        if (newIsMusicOn) {
          window.phaserMusic.resume();
        } else {
          window.phaserMusic.pause();
        }
      }
      return newIsMusicOn;
    });
  };

  useEffect(() => {
    if (gameRef.current) return;

    const wordLists = {
      অ: ["অজগর", "অলু", "অমরাই", "অপসার", "অভিযান"],
      আ: ["আকাশ", "আনারস", "আনন্দ", "আদর", "আলো"],
      ই: ["ইঁদুর", "ইলিশ", "ইট", "ইচ্ছে", "ইঞ্জিন"],
      ঈ: ["ঈগল", "ঈষৎ", "ঈর্ষা", "ঈশ্বর", "ঈদ"],
      উ: ["উলু", "উত্তর", "উদ্যান", "উপহার", "উচ্চ"],
      ঊ: ["ঊষা", "ঊদ্ভিদ", "ঊর্ধ্ব", "ঊর্বর", "ঊষ্ণ"],
      ঋ: ["ঋষি", "ঋতু", "ঋদ্ধি", "ঋণ", "ঋজু"],
      এ: ["এক", "এলো", "এঁক", "এটি", "এবার"],
      ঐ: ["ঐক্য", "ঐতিহ্য", "ঐশ্বর্য", "ঐন্দ্রজালিক", "ঐকান্তিক"],
      ও: ["ওড়া", "ওষুধ", "ওম", "ওজন", "ওষ্ঠ"],
      ঔ: ["ঔষধ", "ঔপনিবেশিক", "ঔরস", "ঔৎসুক্য", "ঔদ্ধত্য"],
    };

    let basket, currentLetter;
    let letterText, words, cursors;
    let gameOver = false,
      music,
      gameScene;
    let batchActive = false;
    let currentBatchWords = [];
    let leftButton, rightButton;
    let leftActive = false,
      rightActive = false;
    let gameWidth, gameHeight;
    let popupText;

    function preload() {
      this.load.image("background", backgroundImage);
      this.load.image("basket", basketImage);
      this.load.audio("backgroundMusic", backgroundMusic);
    }

    function create() {
      gameScene = this;
      gameWidth = this.scale.width;
      gameHeight = this.scale.height;

      this.add.image(gameWidth / 2, gameHeight / 2, "background").setDisplaySize(gameWidth, gameHeight);

      let basketY = gameHeight - 50;
      if (gameWidth <= 768) {
        basketY = gameHeight - 80;
      }

      basket = this.physics.add.image(gameWidth / 2, basketY, "basket").setCollideWorldBounds(true).setScale(0.05 * Math.min(gameWidth / 800, gameHeight / 600)).setImmovable(true);

      const musicButton = this.add.circle(gameWidth - 40, 60, 20, 0xffffff, 0.8).setInteractive().setScrollFactor(0);

      const musicIcon = this.add.text(gameWidth - 40, 60, isMusicOn ? "🔊" : "🔇", {
        fontSize: "20px",
      }).setOrigin(0.5).setScrollFactor(0);

      musicButton.on("pointerdown", () => {
        toggleMusic();
        musicIcon.setText(isMusicOn ? "🔊" : "🔇");
      });

      const playMusicOnce = () => {
        if (!music && isMusicOn) {
          music = this.sound.add("backgroundMusic", { loop: true, volume: 0.5 });
          window.phaserMusic = music;
          music.play().catch((err) => console.log("Music play blocked:", err));
        }
      };

      this.input.once("pointerdown", playMusicOnce);
      this.input.keyboard.once("keydown", playMusicOnce);

      cursors = this.input.keyboard.createCursorKeys();

      this.input.on("pointermove", (pointer) => {
        if (!gameOver && pointer.isDown) {
          basket.x = Phaser.Math.Clamp(pointer.x, basket.width / 2, gameWidth - basket.width / 2);
        }
      });

      // These are for in-game display, but we'll manage the main display with React state
      letterText = this.add.text(gameWidth / 2, 20, "Catch: A", {
        fontSize: `${Math.min(gameWidth * 0.04, 56)}px`,
        fill: "#000",
        stroke: "#ffffff",
        strokeThickness: 4,
      }).setOrigin(0.5, 0).setScrollFactor(0);

      words = this.physics.add.group();
      setNewLetter();

      const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;

      if (isTouchDevice) {
        const buttonSize = Math.min(gameWidth * 0.15, 80);
        const buttonY = gameHeight - buttonSize - 20;

        leftButton = this.add.rectangle(
          buttonSize / 2 + 20,
          buttonY,
          buttonSize,
          buttonSize,
          0x888888,
          0.8
        ).setInteractive().setStrokeStyle(3, 0x000000);

        this.add.text(buttonSize / 2 + 20, buttonY, "←", {
          fontSize: `${buttonSize * 0.6}px`,
          fill: "#000",
        }).setOrigin(0.5);

        rightButton = this.add.rectangle(
          gameWidth - buttonSize / 2 - 20,
          buttonY,
          buttonSize,
          buttonSize,
          0x888888,
          0.8
        ).setInteractive().setStrokeStyle(3, 0x000000);

        this.add.text(gameWidth - buttonSize / 2 - 20, buttonY, "→", {
          fontSize: `${buttonSize * 0.6}px`,
          fill: "#000",
        }).setOrigin(0.5);

        leftButton.on("pointerdown", () => {
          leftActive = true;
        });
        leftButton.on("pointerup", () => {
          leftActive = false;
        });
        leftButton.on("pointerout", () => {
          leftActive = false;
        });

        rightButton.on("pointerdown", () => {
          rightActive = true;
        });
        rightButton.on("pointerup", () => {
          rightActive = false;
        });
        rightButton.on("pointerout", () => {
          rightActive = false;
        });
      }

      const playNow = this.add.text(gameWidth / 2, gameHeight / 2, "PLAY NOW", {
        fontSize: `${Math.min(gameWidth * 0.06, 48)}px`,
        fill: "#fff",
        backgroundColor: "#00aaff",
        padding: { x: 20, y: 10 },
        stroke: "#000",
        strokeThickness: 4,
      }).setOrigin(0.5).setInteractive();

      playNow.on("pointerdown", () => {
        if (!gameOver) {
          playNow.destroy();
          spawnBatch();
        }
      });
    }

    function update() {
      if (gameOver) return;

      if (cursors.left.isDown || leftActive) basket.setVelocityX(-300);
      else if (cursors.right.isDown || rightActive) basket.setVelocityX(300);
      else basket.setVelocityX(0);

      words.getChildren().forEach((word) => {
        if (word.y > gameHeight && !word.caught) {
          if (word.isRight) {
            word.caught = true;
            checkBatchEnd();
          }
          word.destroy();
        }
      });
    }

    function showLetterPopup() {
      if (popupText) popupText.destroy();

      popupText = gameScene.add.text(
        gameWidth / 2,
        gameHeight / 2,
        `Letter: ${currentLetter.toUpperCase()}`, {
          fontSize: `${Math.min(gameWidth * 0.12, 64)}px`,
          fill: "#1a1a1a",
          backgroundColor: "rgba(79, 186, 55, 0.9)",
          padding: { x: 40, y: 25 },
          stroke: "#000000",
          strokeThickness: 2,
          align: "center",
        }
      ).setOrigin(0.5);

      gameScene.time.delayedCall(1500, () => {
        if (popupText) {
          popupText.destroy();
          popupText = null;
        }
      });
    }

    function setNewLetter() {
      const letters = Object.keys(wordLists);
      let newLetter;
      do {
        newLetter = Phaser.Utils.Array.GetRandom(letters);
      } while (newLetter === currentLetter && letters.length > 1);
      currentLetter = newLetter;
      letterText.setText(`Catch: ${currentLetter.toUpperCase()}`);

      showLetterPopup();
    }

    function spawnBatch() {
      if (batchActive || gameOver) return;
      batchActive = true;
      currentBatchWords = [];

      for (let i = 0; i < 2; i++) {
        setTimeout(() => {
          const word = spawnWord(currentLetter, true);
          currentBatchWords.push(word);
          word.catchCallback = () => checkBatchEnd();
        }, i * 500);
      }

      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          let wrongLetter;
          do {
            wrongLetter = Phaser.Utils.Array.GetRandom(Object.keys(wordLists));
          } while (wrongLetter === currentLetter);
          spawnWord(wrongLetter, false);
        }, i * 700);
      }
    }

    function spawnWord(letter, isRight) {
      const wordText = Phaser.Utils.Array.GetRandom(wordLists[letter]);
      const padding = 50;
      let x,
        tries = 0,
        safe = false;
      while (!safe && tries < 50) {
        x = Phaser.Math.Between(50, gameWidth - 50);
        safe = !words.getChildren().some((w) => Math.abs(w.x - x) < w.width + padding);
        tries++;
      }

      let fontSize;
      if (gameWidth < 600) {
        fontSize = Math.min(gameWidth * 0.06, 48);
      } else {
        fontSize = Math.min(gameWidth * 0.035, 28);
      }

      const fontSizePx = `${fontSize}px`;
      const textColors = ["#000000", "#ffffff", "#222222", "#ffea00"];
      const bgColors = ["#00ff00", "#00e5ff", "#ff00aa", "#ffea00"];

      const wordObj = gameScene.add.text(x, 0, wordText, {
        fontSize: fontSizePx,
        fill: isRight ? textColors[0] : "#ff0000",
        stroke: "#000",
        strokeThickness: 2,
        padding: { x: 8, y: 4 },
      });

      if (isRight) {
        wordObj.setBackgroundColor(bgColors[0]);
        let colorIndex = 0;
        gameScene.time.addEvent({
          delay: 250,
          callback: () => {
            if (wordObj.active) {
              wordObj.setStyle({ fill: textColors[colorIndex] });
              wordObj.setBackgroundColor(bgColors[colorIndex]);
              colorIndex = (colorIndex + 1) % bgColors.length;
            }
          },
          loop: true,
        });
      }

      wordObj.isRight = isRight;
      wordObj.caught = false;
      gameScene.physics.add.existing(wordObj);

      const fallSpeed = Phaser.Math.Between(Math.max(8, gameHeight * 0.01), Math.max(15, gameHeight * 0.02));
      wordObj.body.setVelocityY(fallSpeed);

      words.add(wordObj);

      gameScene.physics.add.overlap(basket, wordObj, () => catchWord(wordObj), null, gameScene);

      return wordObj;
    }

    function catchWord(word) {
      if (gameOver || word.caught) return;
      word.caught = true;

      if (word.isRight) {
        setScore((prevScore) => prevScore + 10);
        word.catchCallback?.();
      } else {
        setLives((prevLives) => {
          const newLives = prevLives - 1;
          if (newLives <= 0) endGame();
          return newLives;
        });
        gameScene.cameras.main.shake(20, 0.01);
      }

      word.destroy();
    }

    function checkBatchEnd() {
      const remaining = currentBatchWords.filter((w) => w && !w.caught);
      if (remaining.length === 0) {
        batchActive = false;
        setNewLetter();
        setTimeout(spawnBatch, 500);
      }
    }

    function endGame() {
      gameOver = true;
      words.clear(true, true);

      const gameOverText = gameScene.add.text(gameWidth / 2, gameHeight / 2, "GAME OVER", {
        fontSize: `${Math.min(gameWidth * 0.08, 64)}px`,
        fill: "#ff0000",
        stroke: "#000",
        strokeThickness: 6,
      }).setOrigin(0.5);

      const restartText = gameScene.add.text(
        gameWidth / 2,
        gameHeight / 2 + gameOverText.height,
        "RESTART", {
          fontSize: `${Math.min(gameWidth * 0.045, 36)}px`,
          fill: "#fff",
          stroke: "#000",
          strokeThickness: 4,
          backgroundColor: "#ff0000",
          padding: { x: 10, y: 5 },
        }
      ).setOrigin(0.5).setInteractive();

      restartText.on("pointerdown", () => {
        setScore(0);
        setLives(15);
        gameOver = false;
        batchActive = false;
        if (music) music.stop();
        gameScene.scene.restart();
      });
    }

    const config = {
      type: Phaser.AUTO,
      parent: "game-container",
      width: window.innerWidth > 768 ? window.innerWidth * 0.8 : window.innerWidth * 0.9,
      height: window.innerHeight * 0.8,
      backgroundColor: "#f0f0f0",
      physics: {
        default: "arcade",
        arcade: {
          gravity: { y: 20 },
          debug: false,
        },
      },
      scene: { preload, create, update },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    };

    gameRef.current = new Phaser.Game(config);

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [isMusicOn]);

  return (
    <div style={{ padding: "10px", fontFamily: "Arial, sans-serif" }}>
      {/* Top Bar with Lives, Score, and Back Home Button */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
          padding: "10px 20px",
          background: "linear-gradient(45deg, #007bff, #00c6ff)",
          borderRadius: "10px",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          color: "white",
          fontWeight: "bold",
        }}
      >
        <div style={{ fontSize: "24px" }}>Score: {score}</div>
        <div style={{ fontSize: "24px" }}>Lives: {lives}</div>
        <Link
          to="/"
          style={{
            textDecoration: "none",
            padding: "10px 15px",
            background: "#fff",
            color: "#007bff",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            transition: "background 0.3s ease",
          }}
        >
          Back Home
        </Link>
      </div>

      {/* Main Game Container */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          width: "100%",
        }}
      >
        <div
          id="game-container"
          style={{
            width: window.innerWidth > 768 ? "80%" : "90%",
            height: "80vh",
            background: "#eee",
            overflow: "hidden",
            position: "relative",
            border: "5px solid #007bff",
            borderRadius: "10px",
            boxShadow: "0 0 15px rgba(0, 0, 0, 0.2)",
          }}
        ></div>
      </div>

      {/* More Games Section */}
      <MoreGamesSection />
    </div>
  );
};

export default Soroborno;