import React, { useEffect, useState } from 'react';
import wordData from './word.json';
import { Link } from 'react-router-dom';
import MoreGamesSection from '../../shared/MoreGamesSection';



const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};


const SpellingScramble = () => {
  const [words, setWords] = useState([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(null);
  const [scrambled, setScrambled] = useState([]);
  const [draggedLetterIndex, setDraggedLetterIndex] = useState(null);
  const [score, setScore] = useState(() =>
    parseInt(localStorage.getItem('score')) || 0
  );
  const [hintUsed, setHintUsed] = useState(() =>
    parseInt(localStorage.getItem('hintUsed')) || 0
  );
  const [showHint, setShowHint] = useState(false);
  const [usedHintForWord, setUsedHintForWord] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setWords(wordData);
  }, []);

  useEffect(() => {
    if (words.length === 0) return;
    let savedIndex = parseInt(localStorage.getItem('wordIndex'));
    if (isNaN(savedIndex) || savedIndex >= words.length || savedIndex < 0) {
      savedIndex = Math.floor(Math.random() * words.length);
      localStorage.setItem('wordIndex', savedIndex);
    }
    setCurrentWordIndex(savedIndex);
  }, [words]);

  useEffect(() => {
    if (currentWordIndex === null || words.length === 0) return;
    const currentWord = words[currentWordIndex].word;
    setScrambled(shuffleArray(currentWord.split('')));
    setShowHint(false);
    setUsedHintForWord(false);
    setShowAnswer(false);
  }, [currentWordIndex, words]);

  const handleDragStart = (index) => setDraggedLetterIndex(index);

  const handleDrop = (index) => {
    if (draggedLetterIndex === null) return;
    const newScrambled = [...scrambled];
    [newScrambled[draggedLetterIndex], newScrambled[index]] = [
      newScrambled[index],
      newScrambled[draggedLetterIndex],
    ];
    setScrambled(newScrambled);
    setDraggedLetterIndex(null);
  };

  const handleCheck = () => {
    if (currentWordIndex === null) return;
    const currentWord = words[currentWordIndex].word;
    if (scrambled.join('') === currentWord) {
      const newScore = score + 1;
      setScore(newScore);
      localStorage.setItem('score', newScore);
      nextWord();
    } else {
      alert('❌ Try Again!');
    }
  };

  const nextWord = () => {
    if (currentWordIndex + 1 < words.length) {
      const nextIndex = currentWordIndex + 1;
      setCurrentWordIndex(nextIndex);
      localStorage.setItem('wordIndex', nextIndex);
    } else {
      alert('🎉 All words completed!');
      const randomIndex = Math.floor(Math.random() * words.length);
      setCurrentWordIndex(randomIndex);
      localStorage.setItem('wordIndex', randomIndex);
    }
  };

  const handleShowHint = () => {
    if (usedHintForWord) {
      alert('❗ Only one hint allowed per word!');
      return;
    }
    if (hintUsed < 5) {
      const updatedHint = hintUsed + 1;
      setShowHint(true);
      setUsedHintForWord(true);
      setHintUsed(updatedHint);
      localStorage.setItem('hintUsed', updatedHint);
      setShowAnswer(true); // Reveal the answer along with the hint
    } else {
      alert('❗ You have used all 5 hints!');
    }
  };

  const handleSaveAndExit = () => {
    localStorage.setItem('score', score);
    localStorage.setItem('wordIndex', currentWordIndex);
    localStorage.setItem('hintUsed', hintUsed);
    alert('Progress saved! You can resume later.');
  };

  const handleRestart = () => {
    if (window.confirm('Are you sure you want to restart the game?')) {
      localStorage.removeItem('score');
      localStorage.removeItem('hintUsed');
      localStorage.removeItem('wordIndex');
      setScore(0);
      setHintUsed(0);
      if (words.length > 0) {
        const randomIndex = Math.floor(Math.random() * words.length);
        setCurrentWordIndex(randomIndex);
        localStorage.setItem('wordIndex', randomIndex);
      } else {
        setCurrentWordIndex(null);
      }
      setShowHint(false);
      setUsedHintForWord(false);
      setShowAnswer(false);
    }
  };

  const hintLeft = Math.max(0, 10 - hintUsed);

  return (
<div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      {/* Main Game Container - Made larger */}
      <div className="p-8 w-full mt-100 max-w-4xl mx-auto text-center bg-gray-800 rounded-2xl shadow-2xl mb-8">
        <h2 className="mt-100 text-4xl font-extrabold mb-6 text-green-400">🧠 Spelling Scramble</h2>

        <div className="mb-6 text-xl text-gray-200">
          <p>Rearrange the letters to form the correct word:</p>
          <div className="flex justify-center gap-3 mt-4 flex-wrap">
            {scrambled.map((letter, index) => (
              <div
                key={index}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(index)}
                className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-blue-500 rounded-xl flex items-center justify-center text-2xl sm:text-3xl bg-gray-700 shadow-lg cursor-move select-none text-white"
              >
                {letter}
              </div>
            ))}
          </div>
        </div>

        {showHint && (
          <div className="bg-yellow-600 text-yellow-100 p-4 rounded-lg shadow-lg mt-4 text-lg">
            💡 Hint: {words[currentWordIndex]?.hint}
          </div>
        )}

        {showAnswer && (
          <div className="bg-blue-600 text-white p-3 rounded-lg shadow-lg mt-2 text-lg">
            📝 Answer: {words[currentWordIndex]?.word}
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
          <button
            onClick={handleCheck}
            className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 text-lg"
            disabled={currentWordIndex === null}
          >
            Check
          </button>

          <button
            onClick={handleShowHint}
            className={`px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 text-lg ${
              hintUsed >= 5 || usedHintForWord ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            disabled={hintUsed >= 5 || usedHintForWord || currentWordIndex === null}
          >
            Show Hint ({'🧠'.repeat(hintLeft)})
          </button>

          <button
            onClick={handleRestart}
            className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 text-lg"
          >
            Restart 🔄
          </button>
        </div>

        <p className="mt-8 text-gray-300 text-xl">Current Score: {score}</p>
      </div>

      {/* More Games Section - Centered at bottom */}
      <div className="w-full max-w-4xl mx-auto">
        <MoreGamesSection />
      </div>

      {/* Home Button */}
      <Link 
        to="/"
        className="fixed top-6 right-6 bg-amber-500 hover:bg-amber-600 text-white py-3 px-6 rounded-xl shadow-lg transition-colors duration-300 z-50 flex items-center gap-2 text-lg font-medium transform hover:scale-105"
      >
        <span className="text-xl">🏠</span>
        <span>Home</span>
      </Link>
    </div>
  );
};

export default SpellingScramble;
