import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const getRandomQuestion = () => {
  const operations = ['+', '-', '*', '/'];
  const op = operations[Math.floor(Math.random() * operations.length)];

  let a = Math.floor(Math.random() * 10) + 1;
  let b = Math.floor(Math.random() * 10) + 1;

  if (op === '/') {
    a = a * b;
  }

  return {
    question: `${a} ${op} ${b}`,
    answer: eval(`${a} ${op} ${b}`),
  };
};

const MathQuiz = () => {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(120);
  const [input, setInput] = useState('');
  const [score, setScore] = useState({ correct: 0, wrong: 0, total: 0 });
  const [question, setQuestion] = useState(getRandomQuestion());
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const timer =
      timeLeft > 0 &&
      setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);

    if (timeLeft === 0) {
      setGameOver(true);
    }

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const userAnswer = parseFloat(input);

    if (userAnswer === parseFloat(question.answer.toFixed(2))) {
      setScore((prev) => ({ ...prev, correct: prev.correct + 1, total: prev.total + 1 }));
    } else {
      setScore((prev) => ({ ...prev, wrong: prev.wrong + 1, total: prev.total + 1 }));
    }

    setInput('');
    setQuestion(getRandomQuestion());
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white relative">
      <button
        onClick={() => navigate('/')}
        className="fixed top-4 right-4 bg-gray-700 hover:bg-gray-600 text-white py-3 px-6 rounded-lg shadow-md transition-colors z-50 flex items-center gap-2 text-xl"
      >
        <span>🏠</span>
        <span>Home</span>
      </button>

      <div className="bg-gray-800 text-white rounded-xl shadow-2xl p-10 w-full max-w-4xl relative border-2 border-gray-700">
        <h2 className="text-4xl font-bold mb-8 text-center text-indigo-400">🧠 Math Quiz Challenge</h2>

        {!gameOver ? (
          <div className="space-y-8">
            {/* Score and Timer - now with score on left and time on right */}
            <div className="flex justify-between items-center mb-8">
              <div className="text-2xl">
                ✅ Score: <span className="font-bold text-green-400">{score.correct}</span>
              </div>
              <div className="text-2xl">
                ⏱ Time: <span className="font-bold text-yellow-400">{timeLeft}s</span>
              </div>
            </div>

            <div className="text-6xl font-bold mb-10 py-10 bg-gray-700 rounded-lg text-center border-2 border-gray-600">
              {question.question} = ?
            </div>

            {/* Form container - now matches parent width */}
            <div className="w-full space-y-6">
              <form onSubmit={handleSubmit} className="w-full space-y-6">
                <input
                  type="number"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="w-full bg-gray-700 border-2 border-gray-600 p-5 rounded-lg text-3xl focus:outline-none focus:border-indigo-500 text-white placeholder-gray-400"
                  placeholder="Enter your answer"
                  required
                  autoFocus
                  step="any"
                />
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 px-6 rounded-lg transition text-2xl font-semibold shadow-md"
                >
                  Submit Answer
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-8">
            <h3 className="text-4xl font-bold mb-6 text-red-400">⏱ Time's Up!</h3>
            
            <div className="grid grid-cols-3 gap-6 mb-10">
              <div className="bg-green-900/50 p-6 rounded-lg border-2 border-green-800">
                <p className="text-green-400 text-2xl">✅ Correct</p>
                <p className="text-3xl font-bold">{score.correct}</p>
              </div>
              <div className="bg-red-900/50 p-6 rounded-lg border-2 border-red-800">
                <p className="text-red-400 text-2xl">❌ Wrong</p>
                <p className="text-3xl font-bold">{score.wrong}</p>
              </div>
              <div className="bg-blue-900/50 p-6 rounded-lg border-2 border-blue-800">
                <p className="text-blue-400 text-2xl">📊 Total</p>
                <p className="text-3xl font-bold">{score.total}</p>
              </div>
            </div>

            <button
              onClick={() => {
                setTimeLeft(120);
                setScore({ correct: 0, wrong: 0, total: 0 });
                setQuestion(getRandomQuestion());
                setInput('');
                setGameOver(false);
              }}
              className="bg-purple-600 hover:bg-purple-700 text-white py-4 px-10 rounded-lg text-2xl font-semibold shadow-md"
            >
              🔄 Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MathQuiz;