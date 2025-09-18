import React, { useState, useEffect, useCallback, useRef } from 'react';
import correct from './correct.mp3';
import wrong from './wrong.mp3';
import bgm from './bgm.mp3'; // Add this import for BGM
import './ColorGame.css';

const ColorGame = () => {
  // Game configuration
  const EASY_COLORS = [
    { name: 'Red', hex: '#FF0000', audio: 'red.mp3' },
    { name: 'Blue', hex: '#0000FF', audio: './green.mp3' },
    { name: 'Green', hex: '#008000', audio: './green.mp3' },
    { name: 'Yellow', hex: '#FFFF00', audio: 'yellow.mp3' },
    { name: 'Orange', hex: '#FFA500', audio: 'orange.mp3' },
    { name: 'Purple', hex: '#800080', audio: 'purple.mp3' },
    { name: 'Pink', hex: '#FFC0CB', audio: 'pink.mp3' }
  ];

  const ADVANCED_COLORS = [
    ...EASY_COLORS,
    { name: 'Brown', hex: '#8B4513', audio: 'brown.mp3' },
    { name: 'Black', hex: '#000000', audio: 'black.mp3' },
    { name: 'White', hex: '#FFFFFF', audio: 'white.mp3' },
    { name: 'Gray', hex: '#808080', audio: 'gray.mp3' },
    { name: 'Cyan', hex: '#00FFFF', audio: 'cyan.mp3' },
    { name: 'Magenta', hex: '#FF00FF', audio: 'magenta.mp3' },
    { name: 'Lime', hex: '#00FF00', audio: 'lime.mp3' },
    { name: 'Navy', hex: '#000080', audio: 'navy.mp3' },
    { name: 'Maroon', hex: '#800000', audio: 'maroon.mp3' },
    { name: 'Teal', hex: '#008080', audio: 'teal.mp3' },
    { name: 'Gold', hex: '#FFD700', audio: 'gold.mp3' }
  ];

  // Game state
  const [gameState, setGameState] = useState('menu'); // menu, playing, gameOver
  const [difficulty, setDifficulty] = useState('easy');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [currentOptions, setCurrentOptions] = useState([]);
  const [correctAnswer, setCorrectAnswer] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  
  // Add BGM state and ref
  const [bgmPlaying, setBgmPlaying] = useState(true);
  const bgmRef = useRef(null);

  // Create audio objects for correct and wrong sounds
  const correctAudio = new Audio(correct);
  const wrongAudio = new Audio(wrong);

  // Initialize BGM
  useEffect(() => {
    bgmRef.current = new Audio(bgm);
    bgmRef.current.loop = true;
    bgmRef.current.volume = 0.3;
    
    return () => {
      if (bgmRef.current) {
        bgmRef.current.pause();
      }
    };
  }, []);

  // Get colors based on difficulty
  const getColors = () => difficulty === 'easy' ? EASY_COLORS : ADVANCED_COLORS;

  // Shuffle array utility
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Toggle BGM
  const toggleBGM = () => {
    if (bgmPlaying) {
      bgmRef.current.pause();
    } else {
      bgmRef.current.play().catch(e => console.log('BGM play failed:', e));
    }
    setBgmPlaying(!bgmPlaying);
  };

  // Home button function
  const goHome = () => {
    window.location.href = "/";
  };

  // Play audio with error handling
  const playAudio = (audioFile, volume = 0.5) => {
    if (!audioEnabled) return;
    
    try {
      const audio = new Audio(audioFile);
      audio.volume = volume;
      audio.play().catch(e => console.log('Audio play failed:', e));
    } catch (e) {
      console.log('Audio creation failed:', e);
    }
  };

  // Generate questions for the game
  const generateQuestions = useCallback(() => {
    const colors = getColors();
    const shuffledColors = shuffleArray(colors);
    const gameQuestions = [];

    shuffledColors.forEach(correctColor => {
      // Get 3 random wrong colors
      const wrongColors = colors.filter(c => c.name !== correctColor.name);
      const selectedWrong = shuffleArray(wrongColors).slice(0, 3);
      
      // Create options array and shuffle
      const options = shuffleArray([correctColor, ...selectedWrong]);
      
      gameQuestions.push({
        correct: correctColor,
        options: options
      });
    });

    return gameQuestions;
  }, [difficulty]);

  // Start new game
  const startGame = (selectedDifficulty) => {
    setDifficulty(selectedDifficulty);
    const newQuestions = generateQuestions();
    setQuestions(newQuestions);
    setCurrentQuestion(0);
    setScore(0);
    setGameState('playing');
    setShowFeedback(false);
    setIsAnswered(false);
    
    // Set up first question
    if (newQuestions.length > 0) {
      setCorrectAnswer(newQuestions[0].correct);
      setCurrentOptions(newQuestions[0].options);
      
      // Play the color name after a short delay
      setTimeout(() => {
        playAudio(newQuestions[0].correct.audio);
      }, 1000);
    }
  };

  // Handle color selection
  const handleColorSelect = (selectedColor) => {
    if (isAnswered) return;
    
    setIsAnswered(true);
    const isCorrect = selectedColor.name === correctAnswer.name;
    
    if (isCorrect) {
      setScore(prev => prev + 1);
      setFeedback(`Yes! That's ${correctAnswer.name}!`);
      setShowConfetti(true);
      
      // Play correct audio
      if (audioEnabled) {
        correctAudio.currentTime = 0;
        correctAudio.volume = 0.3;
        correctAudio.play().catch(e => console.log('Correct audio play failed:', e));
      }
      
      // Hide confetti after animation
      setTimeout(() => setShowConfetti(false), 3000);
    } else {
      setFeedback(`Oops! That's ${selectedColor.name}. Try ${correctAnswer.name}!`);
      
      // Play wrong audio
      if (audioEnabled) {
        wrongAudio.currentTime = 0;
        wrongAudio.volume = 0.2;
        wrongAudio.play().catch(e => console.log('Wrong audio play failed:', e));
      }
    }
    
    setShowFeedback(true);
    
    // Move to next question or end game
    setTimeout(() => {
      if (isCorrect) {
        nextQuestion();
      } else {
        // Allow retry
        setShowFeedback(false);
        setIsAnswered(false);
      }
    }, 2500);
  };

  // Move to next question
  const nextQuestion = () => {
    const nextQ = currentQuestion + 1;
    
    if (nextQ >= questions.length) {
      // Game over
      setGameState('gameOver');
    } else {
      // Next question
      setCurrentQuestion(nextQ);
      setCorrectAnswer(questions[nextQ].correct);
      setCurrentOptions(questions[nextQ].options);
      setShowFeedback(false);
      setIsAnswered(false);
      
      // Play next color name
      setTimeout(() => {
        playAudio(questions[nextQ].correct.audio);
      }, 500);
    }
  };

  // Replay current color audio
  const replayAudio = () => {
    if (correctAnswer) {
      playAudio(correctAnswer.audio);
    }
  };

  // Get score stars
  const getStars = () => {
    const percentage = (score / questions.length) * 100;
    if (percentage >= 90) return 3;
    if (percentage >= 70) return 2;
    if (percentage >= 50) return 1;
    return 0;
  };

  // Confetti component
  const Confetti = () => {
    if (!showConfetti) return null;
    
    return (
      <div className="confetti">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="confetti-item"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          >
            🎉
          </div>
        ))}
      </div>
    );
  };

  // Progress bar component
  const ProgressBar = () => {
    const progress = questions.length > 0 ? ((currentQuestion + 1) / questions.length) * 100 : 0;
    
    return (
      <div className="progress-container">
        <div 
          className="progress-bar"
          style={{ width: `${progress}%` }}
        >
          <span className="progress-text">
            {currentQuestion + 1}/{questions.length}
          </span>
        </div>
      </div>
    );
  };

  // Menu screen
  if (gameState === 'menu') {
    return (
      <div className="game-container menu-screen">
        {/* Add BGM toggle button */}
        <button 
          className="bgm-toggle"
          onClick={toggleBGM}
        >
          {bgmPlaying ? '🔇' : '🔈'}
        </button>
        
        {/* Add Home button */}
        <button 
          className="home-button"
          onClick={goHome}
        >
          🏠
        </button>
        
        <div className="menu-card">
          <div className="menu-emoji">🎨</div>
          <h1 className="menu-title">Color Quiz</h1>
          <p className="menu-subtitle">Learn colors while having fun!</p>
          
          <div>
            <button
              onClick={() => startGame('easy')}
              className="menu-button"
            >
              🌟 Easy (7 Colors)
            </button>
            
            <button
              onClick={() => startGame('advanced')}
              className="menu-button advanced"
            >
              🚀 Advanced (18 Colors)
            </button>
          </div>
          
         
        </div>
      </div>
    );
  }

  // Game over screen
  if (gameState === 'gameOver') {
    const stars = getStars();
    const percentage = Math.round((score / questions.length) * 100);
    
    return (
      <div className="game-container gameover-screen">
        {/* Add BGM toggle button */}
        <button 
          className="bgm-toggle"
          onClick={toggleBGM}
        >
          {bgmPlaying ? '🔇' : '🔊'}
        </button>
        
        {/* Add Home button */}
        <button 
          className="home-button"
          onClick={goHome}
        >
          🏠
        </button>
        
        <div className="gameover-card">
          <div className="gameover-emoji">🏆</div>
          <h2 className="gameover-title">Great Job!</h2>
          
          <div className="stars">
            {'⭐'.repeat(stars)}{'☆'.repeat(3-stars)}
          </div>
          
          <div className="score-display">
            <p className="score-value">
              {score} out of {questions.length}
            </p>
            <p className="score-percentage">
              {percentage}% Correct!
            </p>
          </div>
          
          <div>
            <button
              onClick={() => startGame(difficulty)}
              className="gameover-button"
            >
              🔄 Play Again
            </button>
            
            <button
              onClick={() => setGameState('menu')}
              className="gameover-button menu"
            >
              🏠 Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Main game screen
  return (
    <div className="game-container game-screen">
      {/* Add BGM toggle button */}
      <button 
        className="bgm-toggle"
        onClick={toggleBGM}
      >
        {bgmPlaying ? '🔇' : '🔊'}
      </button>
      
      {/* Add Home button */}
      <button 
        className="home-button"
        onClick={goHome}
      >
        🏠
      </button>
        
      <Confetti />
      
      <div>
        
        {/* Header */}
        <div className="game-header">
          <div className="header-top">
            <h2 className="game-title">
              Color Quiz - {difficulty === 'easy' ? 'Easy' : 'Advanced'}
            </h2>
           
          </div>
          
          <ProgressBar />
          
          <div className="game-instruction">
            <p className="color-name">{correctAnswer?.name}</p>
            <p className="score-text">
              Score: {score} | Question {currentQuestion + 1} of {questions.length}
            </p>
          </div>
        </div>

        {/* Color Options */}
        <div className="color-grid">
          {currentOptions.map((color, index) => (
            <div
              key={`${color.name}-${index}`}
              onClick={() => handleColorSelect(color)}
              className={`color-option ${isAnswered ? 'disabled' : ''}`}
              style={{ backgroundColor: color.hex }}
            >
              <span className={`color-label ${color.name === 'White' ? 'white-label' : ''}`}>
                {color.name}
              </span>
            </div>
          ))}
        </div>

        {/* Feedback */}
        {showFeedback && (
          <div className="feedback-container">
            <div className="feedback-emoji">
              {feedback.includes('Yes!') ? '✅' : '❌'}
            </div>
            <p className="feedback-text">
              {feedback}
            </p>
          </div>
        )}

     
      
      </div>
    </div>
  );
};

export default ColorGame;