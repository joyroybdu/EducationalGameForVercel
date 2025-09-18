import React, { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import backgroundImage from "./assets/soroborno.png";
import basketImage from "./assets/basket.png";
import backgroundMusic from "./assets/background.mp3";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import MoreGamesSection from "../../components/shared/MoreGamesSection";

const Benjon = () => {
  const navigate = useNavigate();
  const [isMusicOn, setIsMusicOn] = useState(true);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(15);
  const [currentLetter, setCurrentLetter] = useState("");
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const gameRef = useRef(null);

  const handleGameClick = (path) => {
    navigate(path);
  };

  const toggleMusic = () => {
    setIsMusicOn((s) => {
      const next = !s;
      if (window.phaserMusic) {
        if (next) window.phaserMusic.resume();
        else window.phaserMusic.pause();
      }
      return next;
    });
  };

  // Expose UI setters so Phaser scene can update React UI (score, lives, letter)
  useEffect(() => {
    window.updateGameUI = ({ score: s, lives: l, letter: letterVal }) => {
      if (typeof s === "number") setScore(s);
      if (typeof l === "number") setLives(l);
      if (typeof letterVal === "string") setCurrentLetter(letterVal);
    };

    // for virtual button state
    window.leftActive = false;
    window.rightActive = false;

    // detect touch device for rendering arrows
    const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(touch);

    return () => {
      delete window.updateGameUI;
      delete window.leftActive;
      delete window.rightActive;
    };
  }, []);

  useEffect(() => {
    if (gameRef.current) return;

    const wordLists = {
      ক: ["কমল", "কলা", "কুকুর", "কাক", "কলম"],
      খ: ["খরগোশ", "খাতা", "খাবার", "খেলা", "খুব"],
      গ: ["গরু", "গাড়ি", "গান", "গল্প", "গাছ"],
      ঘ: ["ঘড়ি", "ঘোড়া", "ঘাম", "ঘণ্টা", "ঘট"],
      ঙ: ["রঙ", "ব্যাঙ", "লাঙল", "শুঁয়োপোকা", "নঙ"],
      চ: ["চশমা", "চাবি", "ছবি", "চেয়ার", "চুল"],
      ছ: ["ছাত্র", "ছাতা", "ছোট", "ছাগল", "ছেঁড়া"],
      জ: ["জল", "জামা", "জানালা", "জঙ্গল", "জুতো"],
      ঝ: ["ঝড়", "ঝাল", "ঝুড়ি", "ঝর্ণা", "ঝাঁঝ"],
      ঞ: ["ম্যাও", "মিয়া", "মিঞা", "খঞ্জ", "বিজ্ঞান"],
      ট: ["টাকা", "টিপ", "টিয়া", "トースト", "টুকরা"],
      ঠ: ["ঠোঁট", "ঠাকুমা", "ঠাণ্ডা", "ঠান্ডা", "ঠিক"],
      ড: ["ডিম", "ডাল", "ডাক্তার", "ডুগডুগি", "ডানা"],
      ঢ: ["ঢোল", "ঢাল", "ঢেউ", "ঢেঁকি", "ঢাকনা"],
      ণ: ["হরিণ", "বিনা", "কণা", "ফণা", "গুণ"],
      ত: ["তাল", "তলোয়ার", "তেল", "তোমার", "তেঁতুল"],
      থ: ["থলি", "থাম", "থান", "থই", "থাকি"],
      দ: ["দই", "দালান", "দাঁত", "দিদি", "দোয়েল"],
      ধ: ["ধনুক", "ধান", "ধোবা", "ধৈর্য", "ধূসর"],
      ন: ["নৌকা", "নদী", "নাম", "নীল", "নতুন"],
      প: ["পাখি", "পাতা", "পানি", "পুতুল", "পাপড়"],
      ফ: ["ফুল", "ফল", "ফরিং", "ফাঁকা", "ফেনা"],
      ব: ["বই", "বল", "বাবা", "বিড়াল", "বৃষ্টি"],
      ভ: ["ভাত", "ভালুক", "ভয়", "ভ্রমর", "ভোর"],
      ম: ["মাছ", "মা", "মশা", "মাথা", "মাটি"],
      য: ["যাদু", "যদি", "যন্ত্র", "যুদ্ধ", "যশ"],
      র: ["রঙ", "রাজা", "রাস্তা", "রাগ", "রস"],
      ল: ["লাল", "লতা", "লেখা", "লাঠি", "লাড্ডু"],
      শ: ["শাপলা", "শহর", "শাখা", "শিয়াল", "শব্দ"],
      ষ: ["ষাঁড়", "ষড়যন্ত্র", "ষষ্ঠ", "ষড়ৈশ্বর্য", "বিষ"],
      স: ["সবুজ", "সকাল", "সাপ", "সাইকেল", "সাগর"],
      হ: ["হাত", "হাসি", "হাঁস", "হাতি", "হলুদ"],
      ড়: ["পাহাড়", "পোঁড়ো", "কঁড়ান", "কঁড়", "পাপড়"],
      ঢ়: ["আষাঢ়", "গাঢ়", "ঢেঁকি", "ঢিল", "আঁঢ়াল"],
      য়: ["বায়ু", "নিয়ম", "দয়া", "পায়রা", "রায়"],
      ৎ: ["উৎসব", "সৎ", "যৎ", "বৎসর", "শরৎ"],
    };

    let basket, currentLetterLocal, scoreLocal = 0, livesLocal = 15;
    let words, cursors;
    let gameOver = false, music, gameScene;
    let batchActive = false;
    let currentBatchWords = [];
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

      this.add
        .image(gameWidth / 2, gameHeight / 2, "background")
        .setDisplaySize(gameWidth, gameHeight);

      // Set basket position based on device
      let basketY = gameHeight - 50;
      if (gameWidth <= 768) {
        // mobile devices
        basketY = gameHeight - 80;
      }

      basket = this.physics
        .add.image(gameWidth / 2, basketY, "basket")
        .setCollideWorldBounds(true)
        .setScale(0.05 * Math.min(gameWidth / 800, gameHeight / 600))
        .setImmovable(true);

      // Music control button (Phaser-level fallback)
      const musicButton = this.add.circle(gameWidth - 40, 60, 20, 0xffffff, 0.8).setInteractive().setScrollFactor(0);

      const musicIcon = this.add
        .text(gameWidth - 40, 60, isMusicOn ? "🔊" : "🔇", {
          fontSize: "20px",
        })
        .setOrigin(0.5)
        .setScrollFactor(0);

      musicButton.on("pointerdown", () => {
        // toggle React state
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

      // Touch controls for mobile (drag)
      this.input.on("pointermove", (pointer) => {
        if (!gameOver && pointer.isDown) {
          basket.x = Phaser.Math.Clamp(pointer.x, basket.width / 2, gameWidth - basket.width / 2);
        }
      });

      words = this.physics.add.group();
      setNewLetter();

      this.input.once("pointerdown", () => {
        if (!music && isMusicOn) {
          music = this.sound.add("backgroundMusic", { loop: true, volume: 0.5 });
          window.phaserMusic = music;
          music.play().catch((err) => console.log("Music play blocked:", err));
        }
      });

      const playNow = this.add
        .text(gameWidth / 2, gameHeight / 2, "PLAY NOW", {
          fontSize: `${Math.min(gameWidth * 0.06, 48)}px`,
          fill: "#fff",
          backgroundColor: "#00aaff",
          padding: { x: 20, y: 10 },
          stroke: "#000",
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setInteractive();

      playNow.on("pointerdown", () => {
        if (!gameOver) {
          playNow.destroy();
          spawnBatch();
        }
      });
    }

    function update() {
      if (gameOver) return;

      // use window.leftActive / window.rightActive which can be controlled by React overlay buttons
      const leftA = !!window.leftActive;
      const rightA = !!window.rightActive;

      if (cursors.left.isDown || leftA) basket.setVelocityX(-300);
      else if (cursors.right.isDown || rightA) basket.setVelocityX(300);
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

      popupText = gameScene.add
        .text(gameWidth / 2, gameHeight / 2, `Letter: ${currentLetterLocal?.toUpperCase() || ''}`, {
          fontSize: `${Math.min(gameWidth * 0.12, 64)}px`,
          fill: "#1a1a1a",
          backgroundColor: "rgba(79, 186, 55, 0.9)",
          padding: { x: 40, y: 25 },
          stroke: "#000000",
          strokeThickness: 2,
          align: "center",
        })
        .setOrigin(0.5);

      gameScene.time.delayedCall(1200, () => {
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
      } while (newLetter === currentLetterLocal && letters.length > 1);
      currentLetterLocal = newLetter;

      // inform React UI
      if (window.updateGameUI) window.updateGameUI({ letter: currentLetterLocal });

      showLetterPopup();
    }

    function spawnBatch() {
      if (batchActive || gameOver) return;
      batchActive = true;
      currentBatchWords = [];

      for (let i = 0; i < 2; i++) {
        setTimeout(() => {
          const word = spawnWord(currentLetterLocal, true);
          currentBatchWords.push(word);
          word.catchCallback = () => checkBatchEnd();
        }, i * 500);
      }

      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          let wrongLetter;
          do {
            wrongLetter = Phaser.Utils.Array.GetRandom(Object.keys(wordLists));
          } while (wrongLetter === currentLetterLocal);
          spawnWord(wrongLetter, false);
        }, i * 700);
      }
    }

    function spawnWord(letter, isRight) {
      const wordText = Phaser.Utils.Array.GetRandom(wordLists[letter]);
      const padding = 50;
      let x, tries = 0, safe = false;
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
      }

      gameScene.physics.add.existing(wordObj);
      wordObj.body.setVelocityY(100);

      if (isRight) {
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

      // Adjust falling speed based on screen size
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
        scoreLocal += 10;
        if (window.updateGameUI) window.updateGameUI({ score: scoreLocal });
        word.catchCallback?.();
      } else {
        livesLocal -= 1;
        if (window.updateGameUI) window.updateGameUI({ lives: livesLocal });
        gameScene.cameras.main.shake(20, 0.01);
      }

      word.destroy();
      if (livesLocal <= 0) endGame();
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

      const restartText = gameScene.add
        .text(gameWidth / 2, gameHeight / 2 + gameOverText.height, "RESTART", {
          fontSize: `${Math.min(gameWidth * 0.045, 36)}px`,
          fill: "#ffffff",
          stroke: "#000",
          strokeThickness: 4,
          backgroundColor: "#ff0000",
          padding: { x: 10, y: 5 },
        })
        .setOrigin(0.5)
        .setInteractive();

      restartText.on("pointerdown", () => {
        gameScene.scene.restart();
        scoreLocal = 0;
        livesLocal = 5;
        gameOver = false;
        batchActive = false;
        if (music) music.stop();
        if (window.updateGameUI) window.updateGameUI({ score: scoreLocal, lives: livesLocal });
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

    // initial UI push
    if (window.updateGameUI) window.updateGameUI({ score: scoreLocal, lives: livesLocal, letter: currentLetterLocal });

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
      if (window.phaserMusic) {
        try {
          window.phaserMusic.stop();
        } catch (e) {}
        delete window.phaserMusic;
      }
    };
  }, [isMusicOn]);

  // Arrow handlers for touch overlay
  const handleArrowDown = (side) => {
    if (side === "left") window.leftActive = true;
    else window.rightActive = true;
  };
  const handleArrowUp = (side) => {
    if (side === "left") window.leftActive = false;
    else window.rightActive = false;
  };

  // Responsive sizing helpers
  const topBarHeight = 56;
  const overlayStyle = {
    position: "absolute",
    left: 0,
    right: 0,
    pointerEvents: "none",
  };

  return (
    <div style={{ padding: "10px", position: "relative" }}>
      {/* Top Bar */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
        <Link to="/" style={{ textDecoration: "none" }}>
          <button
            style={{
              padding: "5px 5px",
              background: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Back Home
          </button>
        </Link>
      </div>

      {/* Main Game Container */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          width: "100%",
          position: "relative",
        }}
      >
        {/* External UI overlays (outside the Phaser canvas) */}
        <div
          style={{
            position: "absolute",
            top: 8,
            left: 12,
            zIndex: 20,
            pointerEvents: "auto",
            background: "rgba(86, 8, 88, 0.85)",
            padding: "6px 10px",
            borderRadius: 8,
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            fontWeight: 700,
            fontSize: "clamp(14px, 2.4vw, 20px)",
          }}
        >
          Score: {score}
        </div>

        <div
          style={{
            position: "absolute",
            top: 8,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 20,
            pointerEvents: "none",
             background: "rgba(86, 8, 88, 0.85)",
            padding: "6px 12px",
            borderRadius: 8,
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            fontWeight: 800,
            fontSize: "clamp(18px, 3.2vw, 36px)",
            textAlign: "center",
          }}
        >
          Catch: {currentLetter?.toUpperCase() || "-"}
        </div>

        <div
          style={{
            position: "absolute",
            top: 8,
            right: 12,
            zIndex: 20,
            pointerEvents: "auto",
             background: "rgba(86, 8, 88, 0.85)",
            padding: "6px 10px",
            borderRadius: 8,
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            fontWeight: 700,
            fontSize: "clamp(14px, 2.4vw, 20px)",
          }}
        >
          Lives: {lives}
        </div>

        {/* Music toggle floating button (outside canvas) */}
        <div
          style={{
            position: "absolute",
            top: 8,
            right: 80,
            zIndex: 20,
            pointerEvents: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <button
            onClick={toggleMusic}
            style={{
              pointerEvents: "auto",
              padding: "6px 10px",
              borderRadius: 8,
              border: "none",
              background: "#ffffffcc",
              boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
              cursor: "pointer",
              fontSize: "18px",
            }}
          >
           
          </button>
        </div>

        {/* Phaser container */}
        <div
          id="game-container"
          style={{
            width: window.innerWidth > 768 ? "80%" : "90%",
            height: "80vh",
            background: "#eee",
            overflow: "hidden",
            position: "relative",
            zIndex: 10,
            borderRadius: 12,
          }}
        ></div>

        {/* Virtual arrows for touch — outside the canvas, only visible on touch devices */}
        {isTouchDevice && (
          <>
            <div
              onPointerDown={() => handleArrowDown("left")}
              onPointerUp={() => handleArrowUp("left")}
              onPointerCancel={() => handleArrowUp("left")}
              onPointerLeave={() => handleArrowUp("left")}
              style={{
                position: "absolute",
                left: "3%",
                bottom: "6%",
                zIndex: 30,
                width: "14vw",
                maxWidth: 100,
                height: "14vw",
                maxHeight: 100,
                borderRadius: 14,
                background: "rgba(0,0,0,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "clamp(20px, 4.5vw, 36px)",
                userSelect: "none",
                touchAction: "none",
              }}
            >
              ←
            </div>

            <div
              onPointerDown={() => handleArrowDown("right")}
              onPointerUp={() => handleArrowUp("right")}
              onPointerCancel={() => handleArrowUp("right")}
              onPointerLeave={() => handleArrowUp("right")}
              style={{
                position: "absolute",
                right: "3%",
                bottom: "6%",
                zIndex: 30,
                width: "14vw",
                maxWidth: 100,
                height: "14vw",
                maxHeight: 100,
                borderRadius: 14,
                background: "rgba(0,0,0,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "clamp(20px, 4.5vw, 36px)",
                userSelect: "none",
                touchAction: "none",
              }}
            >
              →
            </div>
          </>
        )}
      </div>

      {/* More Games Section */}
      <MoreGamesSection />
    </div>
  );
};

export default Benjon;
