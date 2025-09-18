import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as Tone from 'tone';
import { Link } from 'react-router-dom';

// Bengali number mapping
const bengaliNumbers = {
  0: '০',
  1: '১',
  2: '২',
  3: '৩',
  4: '৪',
  5: '৫',
  6: '৬',
  7: '৭',
  8: '৮',
  9: '৯'
};

// Function to convert English numbers to Bengali
const toBengaliNumber = (num) => {
  return num.toString().split('').map(digit => bengaliNumbers[digit] || digit).join('');
};

const BanglaSnakeGame = () => {
  const canvasRef = useRef(null);
  const gameLoopRef = useRef(null);
  const joystickRef = useRef(null);
  const [gameState, setGameState] = useState('menu'); // 'menu', 'playing', 'gameOver', 'paused'
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(30);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [currentEquation, setCurrentEquation] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [joystickData, setJoystickData] = useState({ x: 0, y: 0 });
  const [isJoystickActive, setIsJoystickActive] = useState(false);
  const synthRef = useRef(null);
  const playerRef = useRef(null);
  
  
  // Game state
  const gameStateRef = useRef({
    snake: [{ x: 300, y: 200 }],
    direction: { x: 0, y: 0 },
    foodItems: [],
    correctAnswer: null,
    snakeColors: ['#27ae60', '#e74c3c', '#3498db', '#f39c12', '#9b59b6', '#1abc9c'],
    currentColorIndex: 0,
    gameWidth: 600,
    gameHeight: 400,
    cellSize: 20,
    lastMoveTime: 0,
    moveInterval: 200
  });

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768 || 'ontouchstart' in window);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Update canvas size based on screen
  useEffect(() => {
    const updateCanvasSize = () => {
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;
      
      // Game area should be 80% of screen
      const maxWidth = Math.floor(screenWidth * 0.8);
      const maxHeight = Math.floor(screenHeight * 0.6);
      
      // Maintain aspect ratio
      let gameWidth = Math.min(maxWidth, 600);
      let gameHeight = Math.min(maxHeight, 400);
      
      // Ensure minimum size
      if (gameWidth < 300) gameWidth = 300;
      if (gameHeight < 250) gameHeight = 250;
      
      gameStateRef.current.gameWidth = gameWidth;
      gameStateRef.current.gameHeight = gameHeight;
      
      if (canvasRef.current) {
        canvasRef.current.width = gameWidth;
        canvasRef.current.height = gameHeight;
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  // Initialize Tone.js
  useEffect(() => {
    synthRef.current = new Tone.Synth().toDestination();
    playerRef.current = new Tone.Player().toDestination();
    return () => {
      if (synthRef.current) synthRef.current.dispose();
      if (playerRef.current) playerRef.current.dispose();
    };
  }, []);

  // Virtual Joystick Component
  const VirtualJoystick = () => {
    const joystickContainerRef = useRef(null);
    const joystickKnobRef = useRef(null);
    const [knobPosition, setKnobPosition] = useState({ x: 50, y: 50 });

    const handleJoystickStart = (e) => {
      e.preventDefault();
      setIsJoystickActive(true);
      handleJoystickMove(e);
    };

    const handleJoystickMove = (e) => {
      if (!isJoystickActive && e.type !== 'touchstart' && e.type !== 'mousedown') return;
      
      const container = joystickContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      let clientX, clientY;
      if (e.touches) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      
      const x = clientX - rect.left - centerX;
      const y = clientY - rect.top - centerY;
      
      const distance = Math.sqrt(x * x + y * y);
      const maxDistance = rect.width / 2 - 15; // 15px for knob radius
      
      let normalizedX = x / maxDistance;
      let normalizedY = y / maxDistance;
      
      if (distance > maxDistance) {
        normalizedX = (x / distance) * (maxDistance / maxDistance);
        normalizedY = (y / distance) * (maxDistance / maxDistance);
      }
      
      const knobX = 50 + (normalizedX * 35);
      const knobY = 50 + (normalizedY * 35);
      
      setKnobPosition({ x: knobX, y: knobY });
      setJoystickData({ x: normalizedX, y: normalizedY });
      
      // Convert joystick input to direction
      if (gameState === 'playing') {
        const threshold = 0.3;
        if (Math.abs(normalizedX) > Math.abs(normalizedY)) {
          if (normalizedX > threshold) {
            gameStateRef.current.direction = { x: 20, y: 0 }; // Right
          } else if (normalizedX < -threshold) {
            gameStateRef.current.direction = { x: -20, y: 0 }; // Left
          }
        } else {
          if (normalizedY > threshold) {
            gameStateRef.current.direction = { x: 0, y: 20 }; // Down
          } else if (normalizedY < -threshold) {
            gameStateRef.current.direction = { x: 0, y: -20 }; // Up
          }
        }
      }
    };

    const handleJoystickEnd = () => {
      setIsJoystickActive(false);
      setKnobPosition({ x: 50, y: 50 });
      setJoystickData({ x: 0, y: 0 });
    };

    return (
      <div className="fixed bottom-8 left-8 z-50">
        <div
          ref={joystickContainerRef}
          className="relative w-24 h-24 bg-white bg-opacity-30 backdrop-blur-lg rounded-full border-2 border-white border-opacity-50 shadow-lg"
          onTouchStart={handleJoystickStart}
          onTouchMove={handleJoystickMove}
          onTouchEnd={handleJoystickEnd}
          onMouseDown={handleJoystickStart}
          onMouseMove={handleJoystickMove}
          onMouseUp={handleJoystickEnd}
          onMouseLeave={handleJoystickEnd}
        >
          <div
            ref={joystickKnobRef}
            className="absolute w-6 h-6 bg-white bg-opacity-80 rounded-full shadow-md transition-all duration-100 pointer-events-none"
            style={{
              left: `${knobPosition.x}%`,
              top: `${knobPosition.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-white text-xs font-bold opacity-60">🕹️</div>
          </div>
        </div>
      </div>
    );
  };

  // Sound functions
  const playSound = (frequency, duration = 0.2) => {
    if (musicEnabled && synthRef.current) {
      synthRef.current.triggerAttackRelease(frequency, duration);
    }
  };

  const playCorrectSound = () => playSound('C5', 0.3);
  const playWrongSound = () => {
    // Enhanced buzzer sound for wrong answers
    if (musicEnabled && synthRef.current) {
      synthRef.current.triggerAttackRelease('F2', 0.1);
      setTimeout(() => synthRef.current.triggerAttackRelease('E2', 0.1), 100);
      setTimeout(() => synthRef.current.triggerAttackRelease('D2', 0.2), 200);
    }
  };
  const playGameOverSound = () => {
    if (musicEnabled && synthRef.current) {
      synthRef.current.triggerAttackRelease('C2', 0.8);
      setTimeout(() => synthRef.current.triggerAttackRelease('G1', 0.8), 300);
    }
  };

  // Pause/Resume functionality
  const togglePause = () => {
    if (gameState === 'playing') {
      setGameState('paused');
    } else if (gameState === 'paused') {
      setGameState('playing');
    }
  };

  // Generate math equation
  const generateEquation = () => {
    const operators = ['+', '-', '*', '/'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    let num1, num2, answer;
    
    switch(operator) {
      case '+':
        num1 = Math.floor(Math.random() * 50) + 1;
        num2 = Math.floor(Math.random() * 50) + 1;
        answer = num1 + num2;
        break;
      case '-':
        num1 = Math.floor(Math.random() * 50) + 25;
        num2 = Math.floor(Math.random() * num1) + 1;
        answer = num1 - num2;
        break;
      case '*':
        num1 = Math.floor(Math.random() * 10) + 1;
        num2 = Math.floor(Math.random() * 10) + 1;
        answer = num1 * num2;
        break;
      case '/':
        num2 = Math.floor(Math.random() * 10) + 1;
        answer = Math.floor(Math.random() * 10) + 1;
        num1 = num2 * answer;
        break;
      default:
        num1 = 1; num2 = 1; answer = 2;
    }
    
    return {
      question: `${toBengaliNumber(num1)} ${operator} ${toBengaliNumber(num2)}`,
      answer: answer
    };
  };

  // Generate wrong answers
  const generateWrongAnswers = (correctAnswer) => {
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
      const wrong = correctAnswer + Math.floor(Math.random() * 20) - 10;
      if (wrong !== correctAnswer && wrong > 0 && !wrongAnswers.includes(wrong)) {
        wrongAnswers.push(wrong);
      }
    }
    return wrongAnswers;
  };

  // Generate new equation and food items
  const generateNewEquation = useCallback(() => {
    const equation = generateEquation();
    setCurrentEquation(equation);
    
    const correctAnswer = equation.answer;
    const wrongAnswers = generateWrongAnswers(correctAnswer);
    const allAnswers = [correctAnswer, ...wrongAnswers];
    
    // Shuffle answers
    for (let i = allAnswers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allAnswers[i], allAnswers[j]] = [allAnswers[j], allAnswers[i]];
    }
    
    // Create food items at random positions
    const foodItems = allAnswers.map(answer => {
      let x, y;
      let attempts = 0;
      do {
        x = Math.floor(Math.random() * (gameStateRef.current.gameWidth - 80)) + 40;
        y = Math.floor(Math.random() * (gameStateRef.current.gameHeight - 80)) + 40;
        attempts++;
      } while (attempts < 100 && (
        Math.abs(x - gameStateRef.current.snake[0].x) < 60 || 
        Math.abs(y - gameStateRef.current.snake[0].y) < 60
      ));
      
      return {
        x: x,
        y: y,
        answer: answer,
        isCorrect: answer === correctAnswer,
        width: 40,
        height: 40
      };
    });
    
    gameStateRef.current.foodItems = foodItems;
    gameStateRef.current.correctAnswer = correctAnswer;
  }, []);

  // Draw game
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const { gameWidth, gameHeight, snake, foodItems, snakeColors, currentColorIndex } = gameStateRef.current;
    
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, gameWidth, gameHeight);
    gradient.addColorStop(0, '#2c3e50');
    gradient.addColorStop(1, '#34495e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, gameWidth, gameHeight);
    
    // Draw border
    ctx.strokeStyle = '#ecf0f1';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, gameWidth - 4, gameHeight - 4);
    
    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? snakeColors[currentColorIndex] : snakeColors[currentColorIndex] + '80';
      ctx.fillRect(segment.x - 10, segment.y - 10, 20, 20);
      ctx.strokeStyle = '#2c3e50';
      ctx.lineWidth = 2;
      ctx.strokeRect(segment.x - 10, segment.y - 10, 20, 20);
      
      // Draw snake head details
      if (index === 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(segment.x - 6, segment.y - 6, 3, 3); // Left eye
        ctx.fillRect(segment.x + 3, segment.y - 6, 3, 3); // Right eye
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(segment.x - 2, segment.y + 2, 4, 2); // Tongue
      }
    });
    
    // Draw food items
    foodItems.forEach(food => {
      // Food background
      ctx.fillStyle = food.isCorrect ? '#e74c3c' : '#95a5a6';
      ctx.fillRect(food.x - food.width/2, food.y - food.height/2, food.width, food.height);
      ctx.strokeStyle = '#2c3e50';
      ctx.lineWidth = 3;
      ctx.strokeRect(food.x - food.width/2, food.y - food.height/2, food.width, food.height);
      
      // Food emoji
      ctx.font = '16px Arial';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(food.isCorrect ? '🍎' : '🥬', food.x, food.y - 8);
      
      // Answer text (in Bengali)
      ctx.font = 'bold 14px Arial';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(toBengaliNumber(food.answer), food.x, food.y + 8);
    });

    // Draw pause overlay
    if (gameState === 'paused') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, gameWidth, gameHeight);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(24, gameWidth * 0.08)}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PAUSED', gameWidth / 2, gameHeight / 2);
      
      ctx.font = `${Math.max(14, gameWidth * 0.03)}px Arial`;
      ctx.fillText('Tap ⏸️ to resume', gameWidth / 2, gameHeight / 2 + 40);
    }
  }, [gameState]);

  // Check collision
  const checkCollision = (pos1, pos2, threshold = 30) => {
    return Math.abs(pos1.x - pos2.x) < threshold && Math.abs(pos1.y - pos2.y) < threshold;
  };

  // Game update loop
  const update = useCallback(() => {
    if (gameState !== 'playing') return;
    
    const now = Date.now();
    if (now - gameStateRef.current.lastMoveTime < gameStateRef.current.moveInterval) {
      return;
    }
    gameStateRef.current.lastMoveTime = now;
    
    const { snake, direction, foodItems, gameWidth, gameHeight } = gameStateRef.current;
    
    if (direction.x === 0 && direction.y === 0) return;
    
    const head = { ...snake[0] };
    head.x += direction.x;
    head.y += direction.y;
    
    // Wall collision - bounce back (child-friendly)
    if (head.x < 20) head.x = 20;
    if (head.x >= gameWidth - 20) head.x = gameWidth - 20;
    if (head.y < 20) head.y = 20;
    if (head.y >= gameHeight - 20) head.y = gameHeight - 20;
    
    // Check food collision
    let foodEaten = null;
    foodItems.forEach(food => {
      if (checkCollision(head, food)) {
        foodEaten = food;
      }
    });
    
    if (foodEaten) {
      if (foodEaten.isCorrect) {
        // Correct answer
        playCorrectSound();
        setScore(prev => prev + 10);
        gameStateRef.current.snake.unshift(head);
        gameStateRef.current.currentColorIndex = (gameStateRef.current.currentColorIndex + 1) % gameStateRef.current.snakeColors.length;
        generateNewEquation();
      } else {
        // Wrong answer
        playWrongSound();
        setLives(prev => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            setGameState('gameOver');
            playGameOverSound();
          }
          return newLives;
        });
        
        // Shrink snake
        if (gameStateRef.current.snake.length > 1) {
          gameStateRef.current.snake.pop();
        }
        gameStateRef.current.snake[0] = head;
      }
    } else {
      // Normal movement
      gameStateRef.current.snake.unshift(head);
      gameStateRef.current.snake.pop();
    }
  }, [gameState, generateNewEquation, playCorrectSound, playWrongSound, playGameOverSound]);

  // Game loop
  useEffect(() => {
    if (gameState === 'playing' || gameState === 'paused') {
      const gameLoop = () => {
        update();
        draw();
        gameLoopRef.current = requestAnimationFrame(gameLoop);
      };
      gameLoop();
    }
    
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState, update, draw]);

  // Keyboard controls (for desktop)
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Pause/Resume with Space key
      if (e.key === ' ' && (gameState === 'playing' || gameState === 'paused')) {
        e.preventDefault();
        togglePause();
        return;
      }
      
      if (gameState !== 'playing') return;
      
      const { direction } = gameStateRef.current;
      
      switch(e.key) {
        case 'ArrowLeft':
          if (direction.x !== 20) gameStateRef.current.direction = { x: -20, y: 0 };
          break;
        case 'ArrowRight':
          if (direction.x !== -20) gameStateRef.current.direction = { x: 20, y: 0 };
          break;
        case 'ArrowUp':
          if (direction.y !== 20) gameStateRef.current.direction = { x: 0, y: -20 };
          break;
        case 'ArrowDown':
          if (direction.y !== -20) gameStateRef.current.direction = { x: 0, y: 20 };
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState]);

  // Start game
  const startGame = async () => {
    await Tone.start();
    setGameState('playing');
    setScore(0);
    setLives(30);
    
    // Reset game state with current canvas size
    const { gameWidth, gameHeight } = gameStateRef.current;
    gameStateRef.current.snake = [{ x: gameWidth / 2, y: gameHeight / 2 }];
    gameStateRef.current.direction = { x: 0, y: 0 };
    gameStateRef.current.currentColorIndex = 0;
    gameStateRef.current.lastMoveTime = 0;
    
    generateNewEquation();
  };

  // Restart game
  const restartGame = () => {
    setGameState('menu');
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex flex-col items-center justify-center p-2 md:p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full bg-repeat" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />
      </div>
     



      {/* Virtual Joystick for mobile */}
      {isMobile && (gameState === 'playing' || gameState === 'paused') && <VirtualJoystick />}

      {/* Pause/Resume Button for mobile */}
      {isMobile && (gameState === 'playing' || gameState === 'paused') && (
        <button
          onClick={togglePause}
          className="fixed top-4 right-4 z-50 w-12 h-12 bg-red bg-opacity-30 backdrop-blur-lg rounded-full border-2 border-white border-opacity-50 shadow-lg flex items-center justify-center text-white text-xl"
        >
          {gameState === 'paused' ? '▶️' : '⏸️'}
        </button>
      )}

      {/* Game Title */}
      <h1 className="text-3xl md:text-6xl font-bold text-white mb-4 md:mb-8 text-center bg-gradient-to-r from-yellow-400 to-pink-500 bg-clip-text text-transparent px-4">
        🐍 সাপ ম্যাথ  অ্যাডভেঞ্চার 🧮
      </h1>

      {/* Menu Screen */}
      {gameState === 'menu' && (
        <div className="bg-red bg-opacity-20 backdrop-blur-lg rounded-3xl p-6 md:p-12 text-center shadow-2xl border border-white border-opacity-30 max-w-lg mx-4">
          <div className="text-4xl md:text-6xl mb-6">🐍</div>
          <h2 className="text-xl md:text-3xl font-bold text-white mb-6">
            অঙ্ক সমাধান কর এবং সাপ বড় কর !
          </h2>
          <p className="text-red text-sm md:text-lg mb-6 md:mb-8 opacity-90">
            সঠিক উত্তর (🍎) খেলে তোমার রঙিন সাপ বড় হবে।<br/> 
            ভুল উত্তর (🥬) সাপ ছোট করে দেবে!
          </p>
          <button
            onClick={startGame}
            className="bg-gradient-to-r from-green-400 to-blue-500 text-white font-bold py-3 md:py-4 px-6 md:px-8 rounded-full text-lg md:text-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
          >
            🚀 এখনই খেলো!
          </button>
        </div>
      )}

      {/* Game Screen */}
      {(gameState === 'playing' || gameState === 'paused') && (
        <div className="w-full max-w-5xl px-2 md:px-4">
          {/* Score and Lives */}
          <div className="flex justify-between items-center mb-2 md:mb-4 bg-red bg-opacity-20 backdrop-blur-lg rounded-xl md:rounded-2xl p-2 md:p-4">
            <div className="text-white text-sm md:text-xl font-bold flex items-center">
              <span className="text-lg md:text-2xl mr-1 md:mr-2">⭐</span>
              <span className="hidden sm:inline">স্কোর: </span>{toBengaliNumber(score)}
            </div>
            <div className="text-white text-xs md:text-lg text-center flex-1 mx-2">
              {currentEquation && (
            <div className="bg-yellow-400 text-black px-5 md:px-4 py-5 md:py-10 rounded-lg font-bold text-[150%] md:text-[80%] lg:text-[155%]">
                  {currentEquation.question} = ?
                </div>
              )}
            </div>
            <div className="text-white text-sm md:text-xl font-bold flex items-center">
              <span className="text-lg md:text-2xl mr-1 md:mr-2">❤️</span>
              <span className="hidden sm:inline">জীবন: </span>{toBengaliNumber(lives)}
            </div>
          </div>

          {/* Game Canvas */}
          <div className="bg-red bg-opacity-10 backdrop-blur-lg rounded-xl md:rounded-2xl p-2 md:p-4 shadow-2xl">
            <div className="w-full flex justify-center">
              <canvas
                ref={canvasRef}
                width={gameStateRef.current.gameWidth}
                height={gameStateRef.current.gameHeight}
                className="border-2 border-white border-opacity-30 rounded-lg max-w-full h-auto"
                style={{ 
                  maxWidth: '100%', 
                  height: 'auto',
                  touchAction: 'none' // Prevent scrolling on touch
                }}
              />
            </div>
          </div>

          {/* Controls Info */}
          <div className="mt-2 md:mt-4 bg-red bg-opacity-20 backdrop-blur-lg rounded-xl md:rounded-2xl p-2 md:p-4 text-center">
            <p className="text-white text-xs md:text-base">
              {isMobile ? (
                <>🕹️ ভার্চুয়াল জয়স্টিক ব্যবহার কর | ⏸️ বিরতি </>
              ) : (
                <>🖥️ সরানোর জন্য তীর ব্যবহার কর  | বিরতির জন্য স্পেস চাপিও </>
              )}
              <br/>
              🍎 = সঠিক উত্তর | 🥬 = ভুল উত্তর
            </p>
          </div>

          {/* Desktop Controls */}
          {!isMobile && (
            <div className="mt-4 flex justify-center space-x-4">
              <button
                onClick={() => setMusicEnabled(!musicEnabled)}
                className={`px-4 md:px-6 py-2 rounded-full font-bold transition-all duration-200 text-sm md:text-base ${
                  musicEnabled 
                    ? 'bg-green-500 text-white hover:bg-green-600' 
                    : 'bg-gray-500 text-white hover:bg-gray-600'
                }`}
              >
                {musicEnabled ? '🔊 সাউন্ড চালু' : '🔇 সাউন্ড বন্ধ'}
              </button>
              
              <button
                onClick={togglePause}
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 md:px-6 rounded-full transition-all duration-200 text-sm md:text-base"
              >
                {gameState === 'paused' ? '▶️ চালিয়ে যান' : '⏸️ বিরতি'}
              </button>
               <Link to="/" className="home-link">
                        <button className="home-button">
                            🏠 
                        </button>
                    </Link>
            </div>
          )}

          {/* Mobile Music Control */}
          {isMobile && (
            <div className="mt-2 text-center">
              <button
                onClick={() => setMusicEnabled(!musicEnabled)}
                className={`px-4 py-2 rounded-full font-bold transition-all duration-200 text-sm ${
                  musicEnabled 
                    ? 'bg-green-500 text-white hover:bg-green-600' 
                    : 'bg-gray-500 text-white hover:bg-gray-600'
                }`}
              >
                {musicEnabled ? '🔊 চালু' : '🔇 বন্ধ'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === 'gameOver' && (
        <div className="bg-red bg-opacity-20 backdrop-blur-lg rounded-3xl p-6 md:p-12 text-center shadow-2xl border border-white border-opacity-30 max-w-lg mx-4">
          <div className="text-4xl md:text-6xl mb-6">🏁</div>
          <h2 className="text-2xl md:text-4xl font-bold text-white mb-4">
            গেম শেষ!
          </h2>
          <p className="text-white text-lg md:text-xl mb-2">চূড়ান্ত স্কোর: {toBengaliNumber(score)}</p>
          <p className="text-white text-sm md:text-lg mb-6 md:mb-8 opacity-90">
            গণিতের সমস্যাগুলি সমাধান করা দুর্দান্ত কাজ!
          </p>
          <button
            onClick={restartGame}
            className="bg-gradient-to-r from-purple-400 to-pink-500 text-white font-bold py-3 md:py-4 px-6 md:px-8 rounded-full text-lg md:text-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
          >
            🎮 আবার খেলো 
          </button>
        </div>
      )}
    </div>
  );
};

export default BanglaSnakeGame;