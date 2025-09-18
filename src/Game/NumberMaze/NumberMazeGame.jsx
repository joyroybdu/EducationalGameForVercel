import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import './NumberMazeGame.css';
import { Link } from 'react-router-dom';

// Import sound files (make sure to add these to your project)
import bgm from './background.mp3';
import correctSound from './coin.mp3';
import wrongSound from './wrong.mp3';

const NumberMazeGame = () => {
  const gameRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [gameSize, setGameSize] = useState({ width: 800, height: 600 });
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    // Check if device is mobile
    const checkIsMobile = () => {
      return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
    };
    
    setIsMobile(checkIsMobile());
    
    // Handle responsiveness
    const handleResize = () => {
      setIsMobile(checkIsMobile());
      
      // Adjust game size for smaller screens
      const maxWidth = Math.min(800, window.innerWidth - 40);
      const maxHeight = Math.min(600, window.innerHeight - 200);
      
      setGameSize({
        width: maxWidth,
        height: maxHeight
      });
      
      if (gameRef.current) {
        gameRef.current.scale.resize(maxWidth, maxHeight);
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    // Game state
    const gameState = {
      player: null,
      numbers: [],
      currentNumber: 1,
      nextNumberToSpawn: 9,
      cursors: null,
      scoreText: null,
      gameStarted: false,
      totalNumbersOnScreen: 8,
      minDistanceBetweenNumbers: 100,
      touchControls: null,
      touchPointer: null,
      joystick: null,
      joystickBase: null,
      joystickThumb: null,
      bgm: null,
      correctSfx: null,
      wrongSfx: null
    };

    const config = {
      type: Phaser.AUTO,
      width: gameSize.width,
      height: gameSize.height,
      parent: 'game-container',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0 },
          debug: false
        }
      },
      input: {
        touch: {
          capture: true
        }
      },
      scale: {
        mode: Phaser.Scale.NONE,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      scene: {
        preload: function() {
          // Load sounds
          this.load.audio('bgm', bgm);
          this.load.audio('correct', correctSound);
          this.load.audio('wrong', wrongSound);
        },
        create: function() {
          // Add background to the game
          this.add.rectangle(0, 0, gameSize.width, gameSize.height, 0x87CEEB).setOrigin(0);
          
          // Create player (blue square)
          gameState.player = this.add.rectangle(
            gameSize.width / 2, 
            gameSize.height / 2, 
            Math.max(20, gameSize.width * 0.04), 
            Math.max(20, gameSize.width * 0.04), 
            0x3498db

            
          );
          this.physics.add.existing(gameState.player);
          gameState.player.body.setCollideWorldBounds(true);

          // Initialize sounds
          gameState.bgm = this.sound.add('bgm', { loop: true, volume: 0.5 });
          gameState.correctSfx = this.sound.add('correct', { volume: 0.7 });
          gameState.wrongSfx = this.sound.add('wrong', { volume: 0.7 });
          
          // Play background music if not muted
          if (!isMuted) {
            gameState.bgm.play();
          }

          // Create initial numbers (1-8)
          createInitialNumbers.call(this);

          // Keyboard controls
          gameState.cursors = this.input.keyboard.createCursorKeys();

          // Touch controls for mobile
          if (isMobile) {
            createVirtualJoystick.call(this);
          }

          // Score text with responsive sizing
          const fontSize = Math.max(16, gameSize.width * 0.03);
          gameState.scoreText = this.add.text(16, 16, `Find number: ${gameState.currentNumber}`, { 
            fontSize: `${fontSize}px`, 
            fill: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
          });

          // Create mute button
          const muteButton = this.add.text(gameSize.width - 20, 20, isMuted ? '🔇' : '🔊', {
            fontSize: '24px',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
          }).setOrigin(1, 0).setInteractive();
          
          muteButton.on('pointerdown', () => {
            setIsMuted(!isMuted);
            if (isMuted) {
              gameState.bgm.stop();
              muteButton.setText('🔇');
            } else {
              gameState.bgm.play();
              muteButton.setText('🔊');
            }
          });

          gameState.gameStarted = true;
        },
        update: function() {
          if (!gameState.gameStarted) return;

          // Reset velocity each frame
          gameState.player.body.setVelocity(0);

          // Handle keyboard movement
          if (gameState.cursors) {
            // Horizontal movement
            if (gameState.cursors.left.isDown) {
              gameState.player.body.setVelocityX(-200);
            } else if (gameState.cursors.right.isDown) {
              gameState.player.body.setVelocityX(200);
            }

            // Vertical movement
            if (gameState.cursors.up.isDown) {
              gameState.player.body.setVelocityY(-200);
            } else if (gameState.cursors.down.isDown) {
              gameState.player.body.setVelocityY(200);
            }
          }

          // Handle joystick movement
          if (gameState.joystick && gameState.joystick.force > 0) {
            const speed = 200;
            gameState.player.body.setVelocity(
              gameState.joystick.force * Math.cos(gameState.joystick.angle) * speed,
              gameState.joystick.force * Math.sin(gameState.joystick.angle) * speed
            );
          }

          // Check number collection
          gameState.numbers.forEach((number, index) => {
            if (Phaser.Geom.Intersects.RectangleToRectangle(
              gameState.player.getBounds(),
              number.getBounds()
            )) {
              const numberValue = parseInt(number.text);
              
              if (numberValue === gameState.currentNumber) {
                // Correct number - play sound
                if (!isMuted) {
                  gameState.correctSfx.play();
                }
                
                number.destroy();
                gameState.numbers.splice(index, 1);
                gameState.currentNumber++;
                gameState.scoreText.setText(`Find number: ${gameState.currentNumber}`);
                
                // Spawn next number in sequence
                spawnNextNumber.call(this);
              } else {
                // Wrong number - flash red and play sound
                if (!isMuted) {
                  gameState.wrongSfx.play();
                }
                
                number.setBackgroundColor('#ff0000');
                this.time.delayedCall(300, () => {
                  if (number.scene) {
                    number.setBackgroundColor('#2ecc71');
                  }
                });
              }
            }
          });
        }
      }
    };

    function createVirtualJoystick() {
      // Create virtual joystick
      const baseRadius = Math.min(60, gameSize.width * 0.1);
      const thumbRadius = Math.min(30, gameSize.width * 0.05);
      
      // Joystick base (fixed position)
      gameState.joystickBase = this.add.circle(80, gameSize.height - 80, baseRadius, 0x888888, 0.5);
      gameState.joystickBase.setScrollFactor(0);
      gameState.joystickBase.setDepth(1);
      
      // Joystick thumb (moves with touch)
      gameState.joystickThumb = this.add.circle(80, gameSize.height - 80, thumbRadius, 0xCCCCCC, 0.7);
      gameState.joystickThumb.setScrollFactor(0);
      gameState.joystickThumb.setDepth(2);
      
      // Initialize joystick state
      gameState.joystick = {
        baseX: 80,
        baseY: gameSize.height - 80,
        thumbX: 80,
        thumbY: gameSize.height - 80,
        isActive: false,
        angle: 0,
        force: 0
      };
      
      // Touch events for joystick
      gameState.joystickThumb.setInteractive();
      
      this.input.on('pointerdown', (pointer) => {
        // Check if touch is near joystick area
        const distance = Phaser.Math.Distance.Between(
          pointer.x, pointer.y, 
          gameState.joystick.baseX, gameState.joystick.baseY
        );
        
        if (distance < baseRadius * 2) {
          gameState.joystick.isActive = true;
          updateJoystickPosition(pointer.x, pointer.y);
        }
      });
      
      this.input.on('pointermove', (pointer) => {
        if (gameState.joystick.isActive) {
          updateJoystickPosition(pointer.x, pointer.y);
        }
      });
      
      this.input.on('pointerup', () => {
        if (gameState.joystick.isActive) {
          resetJoystick();
        }
      });
      
      function updateJoystickPosition(x, y) {
        const dx = x - gameState.joystick.baseX;
        const dy = y - gameState.joystick.baseY;
        const distance = Math.min(baseRadius, Math.sqrt(dx * dx + dy * dy));
        const angle = Math.atan2(dy, dx);
        
        gameState.joystick.thumbX = gameState.joystick.baseX + Math.cos(angle) * distance;
        gameState.joystick.thumbY = gameState.joystick.baseY + Math.sin(angle) * distance;
        gameState.joystick.angle = angle;
        gameState.joystick.force = distance / baseRadius;
        
        gameState.joystickThumb.setPosition(gameState.joystick.thumbX, gameState.joystick.thumbY);
      }
      
      function resetJoystick() {
        gameState.joystick.isActive = false;
        gameState.joystick.thumbX = gameState.joystick.baseX;
        gameState.joystick.thumbY = gameState.joystick.baseY;
        gameState.joystick.force = 0;
        gameState.joystickThumb.setPosition(gameState.joystick.baseX, gameState.joystick.baseY);
      }
    }

    function createInitialNumbers() {
      // Create numbers 1 through 8 initially
      for (let i = 1; i <= 8; i++) {
        const position = findValidPosition();
        createNumber.call(this, i, position.x, position.y);
      }
    }

    function spawnNextNumber() {
      const position = findValidPosition();
      createNumber.call(this, gameState.nextNumberToSpawn, position.x, position.y);
      gameState.nextNumberToSpawn++;
    }

    function findValidPosition() {
      const minDistance = gameState.minDistanceBetweenNumbers;
      let x, y, isValidPosition;
      let attempts = 0;
      const maxAttempts = 100;

      do {
        isValidPosition = true;
        x = Phaser.Math.Between(50, gameSize.width - 50);
        y = Phaser.Math.Between(50, gameSize.height - 50);
        
        // Check distance from other numbers
        for (const number of gameState.numbers) {
          const distance = Phaser.Math.Distance.Between(x, y, number.x, number.y);
          if (distance < minDistance) {
            isValidPosition = false;
            break;
          }
        }

        // Check distance from player
        if (gameState.player) {
          const distanceToPlayer = Phaser.Math.Distance.Between(x, y, gameState.player.x, gameState.player.y);
          if (distanceToPlayer < minDistance) {
            isValidPosition = false;
          }
        }

        attempts++;
        if (attempts >= maxAttempts) {
          // If we can't find a perfect spot, just pick one
          break;
        }
      } while (!isValidPosition);

      return { x, y };
    }

    function createNumber(value, x, y) {
      const fontSize = Math.max(16, gameSize.width * 0.03);
      const padding = Math.max(5, gameSize.width * 0.01);
      
      const number = this.add.text(x, y, value.toString(), {
        fontSize: `${fontSize}px`,
        color: '#ffffff',
        backgroundColor: '#2ecc71',
        padding: { x: padding, y: padding }
      });
      number.text = value.toString();
      
      this.physics.add.existing(number);
      number.body.setImmovable(true);
      gameState.numbers.push(number);
      return number;
    }

    const game = new Phaser.Game(config);
    gameRef.current = game;

    return () => {
      game.destroy(true);
    };
  }, [gameSize, isMobile, isMuted]);

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="game-container">
      {/* Home Button */}
      {/* Top Bar */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
                <Link
                    to="/"
                    style={{
                        textDecoration: "none",
                        padding: "5px 5px",
                        background: "#007bff",
                        color: "white",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                    }}
                >
                    Back Home
                </Link>
            </div>
      
      {/* Mute Button */}
      {/* <button 
        onClick={toggleMute}
        className="fixed top-4 left-4 bg-gray-700 hover:bg-gray-800 text-white py-2 px-4 rounded-xl shadow-lg transition-colors duration-300 z-50 flex items-center gap-2 text-sm md:text-base font-medium transform hover:scale-105"
      >
        {isMuted ? '🔇 Unmute' : '🔊 Mute'}
      </button> */}
      
      <div 
        id="game-container" 
        style={{ 
          width: `${gameSize.width}px`, 
          height: `${gameSize.height}px`,
          margin: '0 auto'
        }}
      ></div>
      
      <div className="bg-white bg-opacity-90 p-4 md:p-6 rounded-lg shadow-xl max-w-md mx-auto mb-8 mt-4">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-3">Number Sequence Game</h2>
        <ul className="space-y-2 text-gray-700 text-sm md:text-base">
          <li className="flex items-start">
            <span className="mr-2 text-green-500">•</span>
            <p>Collect numbers in order starting from 1</p>
          </li>
          <li className="flex items-start">
            <span className="mr-2 text-green-500">•</span>
            <p>When you collect a number, the next one appears</p>
          </li>
          {isMobile ? (
            <li className="flex items-start">
              <span className="mr-2 text-green-500">•</span>
              <p>Use the virtual joystick to move the blue square</p>
            </li>
          ) : (
            <li className="flex items-start">
              <span className="mr-2 text-green-500">•</span>
              <p>Use arrow keys to move the blue square</p>
            </li>
          )}
          <li className="flex items-start">
            <span className="mr-2 text-green-500">•</span>
            <p>Use the mute button to control sound</p>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default NumberMazeGame;