import React, { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import backgroundImage from "./assets/background.png";
import basketImage from "./assets/basket.png";
import backgroundMusic from "./assets/background.mp3";
import MoreGamesSection from "../../components/shared/MoreGamesSection";
import { Link } from "react-router-dom";

const CatchWord = () => {
  const gameRef = useRef(null);
  // UI state (rendered outside the game container)
  const [score, setScore] = useState(0);

  const [lives, setLives] = useState(15);
  const [currentLetter, setCurrentLetter] = useState("A");
  const [isMusicOn, setIsMusicOn] = useState(true);
  const [isTouchDevice, setIsTouchDevice] = useState(
    typeof navigator !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0)
  );

  // update device type on resize/orientation change
  useEffect(() => {
    function handleResize() {
      setIsTouchDevice("ontouchstart" in window || navigator.maxTouchPoints > 0);
    }
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, []);

  // Toggle music from React UI (also used by Phaser scene)
  const toggleMusic = () => {
    setIsMusicOn(prev => {
      const newVal = !prev;
      if (window.phaserMusic) {
        try {
          if (newVal) window.phaserMusic.resume();
          else window.phaserMusic.pause();
        } catch (err) {
          // ignore
        }
      }
      return newVal;
    });
  };

  useEffect(() => {
    if (gameRef.current) return;

    // word lists
    const wordLists = {
      a: ["apple", "ant", "animal", "astronaut", "alligator", "arrow", "apricot"],
      b: ["ball", "banana", "butterfly", "bear", "book", "bubble", "button"],
      c: ["cat", "car", "cake", "candle", "camel", "castle", "cloud"],
      d: ["dog", "dolphin", "dragon", "diamond", "door", "drum", "duck"],
      e: ["elephant", "egg", "engine", "earth", "envelope", "eagle", "elbow"],
      f: ["fish", "flower", "frog", "fire", "fox", "flag", "fan"],
      g: ["giraffe", "guitar", "ghost", "garden", "gate", "glasses", "grape"],
      h: ["house", "horse", "hat", "heart", "hammer", "honey", "harp"],
      i: ["ice", "igloo", "island", "iron", "ivy", "insect", "inch"],
      j: ["jelly", "jacket", "jungle", "juice", "jewel", "jump", "jam"],
      k: ["kite", "kitten", "king", "key", "kettle", "kiwi", "knight"],
      l: ["lion", "ladder", "leaf", "lamp", "lizard", "lollipop", "lock"],
      m: ["monkey", "moon", "mountain", "mouse", "milk", "mirror", "map"],
      n: ["nest", "nose", "necklace", "nail", "net", "nut", "nurse"],
      o: ["orange", "owl", "octopus", "ocean", "olive", "onion", "ostrich"],
      p: ["penguin", "pizza", "panda", "pear", "parrot", "potato", "pencil"],
      q: ["queen", "quilt", "quill", "quail", "question", "quiver", "quartz"],
      r: ["rabbit", "rainbow", "robot", "ring", "rocket", "rose", "radio"],
      s: ["sun", "star", "snake", "sandwich", "sock", "scissors", "ship"],
      t: ["tree", "tiger", "table", "turtle", "telephone", "train", "tomato"],
      u: ["umbrella", "unicorn", "uniform", "urchin", "ukulele", "universe", "under"],
      v: ["violin", "vase", "volcano", "vegetable", "van", "vest", "vulture"],
      w: ["whale", "watermelon", "window", "wheel", "watch", "wolf", "worm"],
      x: ["xylophone", "x-ray", "xenops", "xerus", "xebec", "xenon", "xylem"],
      y: ["yacht", "yak", "yarn", "yolk", "yew", "yurt", "yucca"],
      z: ["zebra", "zipper", "zoo", "zero", "zucchini", "zigzag", "zither"]
    };

    // Phaser variables kept inside effect closure
    let basket, currentLetter, scoreLocal = 0, livesLocal = 15;
    let words, cursors;
    let gameOver = false, music, gameScene;
    let batchActive = false;
    let currentBatchWords = [];
    let leftActive = false, rightActive = false;
    let gameWidth, gameHeight;
    let popupText;

    // expose a function so Phaser scene can update React UI
    window.updateGameUI = ({ score: s, lives: l, letter: letterVal }) => {
      if (typeof s === "number") setScore(s);
      if (typeof l === "number") setLives(l);
      if (typeof letterVal === "string") setCurrentLetter(letterVal.toUpperCase());
    };

    function preload() {
      this.load.image("background", backgroundImage);
      this.load.image("basket", basketImage);
      this.load.audio("backgroundMusic", backgroundMusic);
    }

    function create() {
      gameScene = this;
      gameWidth = this.scale.width;
      gameHeight = this.scale.height;

      this.add.image(gameWidth / 2, gameHeight / 2, "background")
        .setDisplaySize(gameWidth, gameHeight);

      // Set basket position based on device
      let basketY = gameHeight - 50;
      if (gameWidth <= 768) {
        basketY = gameHeight - 80;
      }

      basket = this.physics.add.image(gameWidth / 2, basketY, "basket")
        .setCollideWorldBounds(true)
        .setScale(0.05 * Math.min(gameWidth / 800, gameHeight / 600))
        .setImmovable(true);

      // Play music when user interacts (browser policies)
      const playMusicOnce = () => {
        if (!music && isMusicOn) {
          music = this.sound.add("backgroundMusic", { loop: true, volume: 0.5 });
          window.phaserMusic = music;
          music.play().catch(err => console.log("Music play blocked:", err));
        }
      };

      this.input.once("pointerdown", playMusicOnce);
      this.input.keyboard.once("keydown", playMusicOnce);

      cursors = this.input.keyboard.createCursorKeys();

      // Touch controls for mobile (pointer move)
      this.input.on("pointermove", (pointer) => {
        if (!gameOver && pointer.isDown) {
          basket.x = Phaser.Math.Clamp(pointer.x, basket.width / 2, gameWidth - basket.width / 2);
        }
      });

      // Initialize groups and initial UI
      words = this.physics.add.group();
      setNewLetter(); // also updates UI via window.updateGameUI

      // Expose control setters so React overlay buttons can control the in-scene variables
      window.phaserControls = {
        setLeft(val) { leftActive = !!val; },
        setRight(val) { rightActive = !!val; }
      };

      // Start prompt overlay (simple)
      const playNow = this.add.text(gameWidth / 2, gameHeight / 2, "PLAY NOW", {
        fontSize: `${Math.min(gameWidth * 0.06, 48)}px`,
        fill: "#fff",
        backgroundColor: "#00aaff",
        padding: { x: 20, y: 10 },
        stroke: "#000",
        strokeThickness: 4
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

      // handle arrow controls (keyboard or touch via window.phaserControls)
      if ((cursors && cursors.left && cursors.left.isDown) || leftActive) basket.setVelocityX(-300);
      else if ((cursors && cursors.right && cursors.right.isDown) || rightActive) basket.setVelocityX(300);
      else basket.setVelocityX(0);

      // destroy off-screen words; penalize missed right words
      words.getChildren().forEach(word => {
        if (word.y > gameHeight && !word.caught) {
          if (word.isRight) {
            // If a correct word falls off screen without being caught, treat as missed
            word.caught = true;
            // reduce a life for missing a correct item
            livesLocal--;
            window.updateGameUI({ lives: livesLocal, score: scoreLocal });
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
        `Letter: ${currentLetter.toUpperCase()}`,
        {
          fontSize: `${Math.min(gameWidth * 0.12, 64)}px`,
          fill: "#1a1a1a",
          backgroundColor: "rgba(79, 186, 55, 0.9)",
          padding: { x: 40, y: 25 },
          stroke: "#000000",
          strokeThickness: 2,
          align: "center"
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
      // update React UI
      window.updateGameUI({ letter: currentLetter });
      showLetterPopup();
    }

    function spawnBatch() {
      if (batchActive || gameOver) return;
      batchActive = true;
      currentBatchWords = [];

      // spawn some correct words (2)
      for (let i = 0; i < 2; i++) {
        setTimeout(() => {
          const word = spawnWord(currentLetter, true);
          currentBatchWords.push(word);
          word.catchCallback = () => checkBatchEnd();
        }, i * 500);
      }

      // spawn some wrong words (3)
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
      let x, tries = 0, safe = false;
      while (!safe && tries < 50) {
        x = Phaser.Math.Between(50, gameWidth - 50);
        safe = !words.getChildren().some(w => Math.abs(w.x - x) < (w.width || 60) + padding);
        tries++;
      }

      let fontSize;
      if (gameWidth < 600) {
        fontSize = Math.min(gameWidth * 0.06, 48);
      } else {
        fontSize = Math.min(gameWidth * 0.035, 28);
      }
      const fontSizePx = `${fontSize}px`;

      // Colors for blinking text/background
      const textColors = ["#000000", "#ffffff", "#222222", "#ffea00"];
      const bgColors = ["#00ff00", "#00e5ff", "#ff00aa", "#ffea00"];

      const wordObj = gameScene.add.text(x, 0, wordText, {
        fontSize: fontSizePx,
        fill: isRight ? textColors[0] : "#ff0000",
        stroke: "#000",
        strokeThickness: 2,
        padding: { x: 8, y: 4 }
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
          loop: true
        });
      }

      wordObj.isRight = isRight;
      wordObj.caught = false;

      const fallSpeed = Phaser.Math.Between(
        Math.max(8, gameHeight * 0.01),
        Math.max(15, gameHeight * 0.02)
      );
      wordObj.body.setVelocityY(fallSpeed);

      words.add(wordObj);

      gameScene.physics.add.overlap(
        basket,
        wordObj,
        () => catchWord(wordObj),
        null,
        gameScene
      );

      return wordObj;
    }

    function catchWord(word) {
      if (gameOver || word.caught) return;
      word.caught = true;

      if (word.isRight) {
        scoreLocal += 10;
        window.updateGameUI({ score: scoreLocal, lives: livesLocal });
        word.catchCallback?.();
      } else {
        livesLocal--;
        window.updateGameUI({ lives: livesLocal });
        gameScene.cameras.main.shake(20, 0.01);
      }

      word.destroy();
      if (livesLocal <= 0) endGame();
    }

    function checkBatchEnd() {
      const remaining = currentBatchWords.filter(w => w && !w.caught);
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
        strokeThickness: 6
      }).setOrigin(0.5);

      const restartText = gameScene.add.text(
        gameWidth / 2,
        gameHeight / 2 + gameOverText.height,
        "RESTART",
        {
          fontSize: `${Math.min(gameWidth * 0.045, 36)}px`,
          fill: "#fff",
          stroke: "#000",
          strokeThickness: 4,
          backgroundColor: "#ff0000",
          padding: { x: 10, y: 5 }
        }
      ).setOrigin(0.5).setInteractive();

      restartText.on("pointerdown", () => {
        // reset local state
        scoreLocal = 0;
        livesLocal = 15;
        gameOver = false;
        batchActive = false;
        // update React UI
        window.updateGameUI({ score: scoreLocal, lives: livesLocal });
        if (music) {
          try { music.stop(); } catch (e) {}
          music = null;
          window.phaserMusic = null;
        }
        gameScene.scene.restart();
      });
    }

    // Phaser config, use responsive sizes
    const config = {
      type: Phaser.AUTO,
      parent: "game-container",
      width: window.innerWidth > 768 ? Math.floor(window.innerWidth * 0.98) : Math.floor(window.innerWidth * 0.98),
      height: Math.floor(window.innerHeight * 0.64),
      backgroundColor: "#f0f0f0",
      physics: {
        default: "arcade",
        arcade: {
          gravity: { y: 20 },
          debug: false
        }
      },
      scene: { preload, create, update },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
      }
    };

    gameRef.current = new Phaser.Game(config);

    // initialize React UI from Phaser initial values
    setScore(scoreLocal);
    setLives(livesLocal);
    setCurrentLetter((currentLetter || "A").toUpperCase());

    // cleanup on unmount
    return () => {
      if (gameRef.current) {
        try {
          gameRef.current.destroy(true);
        } catch (e) {}
        gameRef.current = null;
      }
      // clean window hooks
      try {
        delete window.updateGameUI;
        delete window.phaserControls;
      } catch (e) {}
    };
  }, [isMusicOn]);

  // React overlay handlers for touch arrows: call phaserControls
  const handleLeftDown = () => {
    if (window.phaserControls) window.phaserControls.setLeft(true);
  };
  const handleLeftUp = () => {
    if (window.phaserControls) window.phaserControls.setLeft(false);
  };
  const handleRightDown = () => {
    if (window.phaserControls) window.phaserControls.setRight(true);
  };
  const handleRightUp = () => {
    if (window.phaserControls) window.phaserControls.setRight(false);
  };

  // Responsive inline sizes for the top info bar
  const infoFontSize = Math.min(Math.max(window.innerWidth * 0.02, 14), 28);
  const letterFontSize = Math.min(Math.max(window.innerWidth * 0.04, 20), 48);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 12 }}>
      {/* Top Bar */}
      <div style={{
        width: window.innerWidth > 768 ? "80%" : "95%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
        gap: 10,
        flexWrap: "wrap"
      }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Link
            to="/"
            style={{
              textDecoration: "none",
              padding: "6px 10px",
              background: "#007bff",
              color: "white",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 14
            }}
          >
            Back Home
          </Link>
        </div>

       {/* Info panel (Score, Letter, Lives) - outside Phaser canvas */}
<div
  style={{
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    maxWidth: 800,
    padding: "6px 8px",
    borderRadius: 12,
    background: "linear-gradient(135deg, #6a11cb, #2575fc)",
    boxShadow: "0 3px 8px rgba(0,0,0,0.12)",
  }}
>
  {/* Score */}
  <div
    style={{
      flex: "1 1 90px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "6px 10px",
      borderRadius: 10,
      background: "rgba(255,255,255,0.9)",
      boxShadow: "0 2px 5px rgba(0,0,0,0.08)",
      minWidth: 80,
    }}
  >
    <div style={{ fontSize: Math.max(infoFontSize - 4, 12), fontWeight: 500, color: "#444" }}>
      Score
    </div>
    <div
      style={{
        fontSize: Math.max(infoFontSize - 2, 14),
        fontWeight: 700,
        color: "#2c3e50",
      }}
    >
      {score}
    </div>
  </div>

  {/* Catch Letter */}
  <div
    style={{
      flex: "1 1 100px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "6px 10px",
      borderRadius: 10,
      background: "rgba(255,255,255,0.9)",
      boxShadow: "0 2px 5px rgba(0,0,0,0.08)",
      minWidth: 100,
    }}
  >
    <div style={{ fontSize: Math.max(infoFontSize - 4, 12), fontWeight: 500, color: "#444" }}>
      Catch
    </div>
    <div
      style={{
        fontSize: letterFontSize - 4,
        fontWeight: 800,
        letterSpacing: 1,
        color: "#6a11cb",
      }}
    >
      {currentLetter}
    </div>
  </div>

  {/* Lives */}
  <div
    style={{
      flex: "1 1 90px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "6px 10px",
      borderRadius: 10,
      background: "rgba(255,255,255,0.9)",
      boxShadow: "0 2px 5px rgba(0,0,0,0.08)",
      minWidth: 80,
    }}
  >
    <div style={{ fontSize: Math.max(infoFontSize - 4, 12), fontWeight: 500, color: "#444" }}>
      Lives
    </div>
    <div
      style={{
        fontSize: Math.max(infoFontSize - 2, 14),
        fontWeight: 700,
        color: "#e74c3c",
      }}
    >
      {lives}
    </div>
  </div>

  {/* Music toggle */}
  <div style={{ flex: "1 1 120px", display: "flex", justifyContent: "center" }}>
    <button
      onClick={toggleMusic}
      style={{
        padding: "6px 12px",
        borderRadius: 8,
        border: "none",
        background: isMusicOn
          ? "linear-gradient(135deg, #28a745, #218838)"
          : "linear-gradient(135deg, #6c757d, #495057)",
        color: "white",
        cursor: "pointer",
        fontSize: 12,
        fontWeight: 600,
        boxShadow: "0 2px 5px rgba(0,0,0,0.12)",
        transition: "all 0.2s ease",
      }}
    >
      {isMusicOn ? "🔊 Music" : "🔇 Music"}
    </button>
  </div>
</div>


      </div>

      {/* Game container */}
      <div
        id="game-container"
        style={{
          margin: "10px 0",
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: window.innerWidth > 768 ? "80%" : "95%",
          height: window.innerHeight > 600 ? "65vh" : "55vh",
          overflow: "hidden",
          position: "relative",
          backgroundColor: "#f8f8f8",
          borderRadius: 8,
          boxShadow: "0 6px 18px rgba(0,0,0,0.08)"
        }}
      >
        {/* Phaser app will mount into this div */}
        {/* Touch virtual arrows - only show on touch devices */}
        {isTouchDevice && (
          <>
            {/* Left arrow */}
            <div
              onPointerDown={handleLeftDown}
              onPointerUp={handleLeftUp}
              onPointerLeave={handleLeftUp}
              style={{
                position: "absolute",
                bottom: 18,
                left: 18,
                width: Math.min(92, window.innerWidth * 0.18),
                height: Math.min(92, window.innerWidth * 0.18),
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.12)",
                userSelect: "none",
                zIndex: 50,
                touchAction: "none"
              }}
            >
              <div style={{ fontSize: Math.min(36, window.innerWidth * 0.06), fontWeight: 700 }}>◀</div>
            </div>

            {/* Right arrow */}
            <div
              onPointerDown={handleRightDown}
              onPointerUp={handleRightUp}
              onPointerLeave={handleRightUp}
              style={{
                position: "absolute",
                bottom: 18,
                right: 18,
                width: Math.min(92, window.innerWidth * 0.18),
                height: Math.min(92, window.innerWidth * 0.18),
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.12)",
                userSelect: "none",
                zIndex: 50,
                touchAction: "none"
              }}
            >
              <div style={{ fontSize: Math.min(36, window.innerWidth * 0.06), fontWeight: 700 }}>▶</div>
            </div>
          </>
        )}
      </div>

      {/* More games section */}
      <div style={{ width: window.innerWidth > 768 ? "80%" : "95%", marginTop: 20 }}>
        <MoreGamesSection />
      </div>
    </div>
  );
};

export default CatchWord;
