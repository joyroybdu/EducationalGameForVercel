import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MoreGamesSection from '../../shared/MoreGamesSection';

const generateEquation = () => {
  const operations = ['+', '-'];
  const op = operations[Math.floor(Math.random() * operations.length)];

  let a = Math.floor(Math.random() * 10) + 1;
  let b = Math.floor(Math.random() * 10) + 1;
  let equationStr;
  let answer;

  if (op === '+') {
    const result = a + b;
    const hide = Math.floor(Math.random() * 3);
    if (hide === 0) {
      equationStr = `? + ${b} = ${result}`;
      answer = a;
    } else if (hide === 1) {
      equationStr = `${a} + ? = ${result}`;
      answer = b;
    } else {
      equationStr = `${a} + ${b} = ?`;
      answer = result;
    }
  } else {
    if (a < b) [a, b] = [b, a];
    const result = a - b;
    const hide = Math.floor(Math.random() * 3);
    if (hide === 0) {
      equationStr = `? - ${b} = ${result}`;
      answer = a;
    } else if (hide === 1) {
      equationStr = `${a} - ? = ${result}`;
      answer = b;
    } else {
      equationStr = `${a} - ${b} = ?`;
      answer = result;
    }
  }

  return { equationStr, answer };
};

const Equation = () => {
  const navigate = useNavigate();
  const [equation, setEquation] = useState({ equationStr: '', answer: 0 });
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);

  useEffect(() => {
    setEquation(generateEquation());
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const userAns = Number(userInput);
    if (userAns === equation.answer) {
      setFeedback('✅ Correct!');
      setScore((prev) => prev + 1);
      setStreak((prev) => {
        const newStreak = prev + 1;
        if (newStreak > maxStreak) setMaxStreak(newStreak);
        return newStreak;
      });
    } else {
      setFeedback(`❌ Wrong! Correct answer: ${equation.answer}`);
      setStreak(0);
    }
    setTotal((prev) => prev + 1);
    setUserInput('');
    setTimeout(() => {
      setFeedback('');
      setEquation(generateEquation());
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      {/* Home Button */}
      <button
        onClick={() => navigate('/')}
        className="fixed top-4 right-4 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg shadow-md transition-colors z-50 flex items-center gap-2"
      >
        <span>🏠</span>
        <span>Home</span>
      </button>

      {/* Main Game Container */}
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <div className="max-w-2xl w-full bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700 mb-8">
          <h1 className="text-3xl font-bold mb-6 text-center text-indigo-400">
            🧮 Equation Solver Challenge
          </h1>

          <div className="text-5xl font-mono mb-8 py-6 bg-gray-700 rounded-lg text-center text-white">
            {equation.equationStr}
          </div>

          <form onSubmit={handleSubmit} className="mb-6 flex flex-col sm:flex-row justify-center items-center gap-4">
            <input
              type="number"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className="border-2 border-gray-600 bg-gray-700 rounded-lg px-6 py-3 w-full sm:w-48 text-center text-2xl focus:outline-none focus:border-indigo-500 text-white placeholder-gray-400"
              placeholder="?"
              required
              autoFocus
            />
            <button
              type="submit"
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg text-xl font-semibold transition-colors shadow-md"
            >
              Check Answer
            </button>
          </form>

          {feedback && (
            <p className={`text-xl font-semibold mb-6 text-center ${feedback.includes('✅') ? 'text-green-400' : 'text-red-400'}`}>
              {feedback}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="bg-gray-700 p-4 rounded-lg">
              <div className="text-gray-400">Score</div>
              <div className="text-2xl font-bold text-white">
                {score} <span className="text-gray-400">/ {total}</span>
              </div>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg">
              <div className="text-gray-400">Current Streak</div>
              <div className="text-2xl font-bold text-white">{streak}</div>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg">
              <div className="text-gray-400">Max Streak</div>
              <div className="text-2xl font-bold text-white">{maxStreak}</div>
            </div>
          </div>
        </div>
      </div>

      {/* More Games Section - Placed below the main content */}
      <div className=" mr-50 max-w-6xl mx-auto pb-12">
        <MoreGamesSection />
      </div>
    </div>
  );
};

export default Equation;