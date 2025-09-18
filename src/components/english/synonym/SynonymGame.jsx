import React, { useState, useEffect } from "react";
import TopGames from "../../shared/TopGames/TopGames";
import word from "./words.json";

const SynonymGame = ({ username }) => {
  const [currentWord, setCurrentWord] = useState({});
  const [lastWord, setLastWord] = useState({});
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState("");
  const [extraSynonym, setExtraSynonym] = useState("");
  const [score, setScore] = useState(0);

  const getRandomWord = () => {
    const random = word[Math.floor(Math.random() * word.length)];
    setCurrentWord(random);
    setInput("");
    setExtraSynonym("");
  };

  useEffect(() => {
    getRandomWord();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    const userAnswer = input.trim().toLowerCase();
    const isCorrect = currentWord.synonyms.some(
      (synonym) => synonym.toLowerCase() === userAnswer
    );

    setLastWord(currentWord);

    if (isCorrect) {
      const otherSynonyms = currentWord.synonyms.filter(
        (synonym) => synonym.toLowerCase() !== userAnswer
      );
      const randomOther =
        otherSynonyms[Math.floor(Math.random() * otherSynonyms.length)];
      setExtraSynonym(randomOther);
      setFeedback("✅ Correct!");
      setScore(score + 1);
    } else {
      setFeedback(
        `❌ Wrong! Correct answers: ${currentWord.synonyms.join(", ")}`
      );
      setExtraSynonym("");
    }

    getRandomWord();
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-2xl p-10 rounded-lg shadow-2xl bg-white text-center">
        <h1 className="text-4xl font-bold mb-6">Synonym Game</h1>

        <h2 className="text-2xl mb-8">
          What is a synonym of:{" "}
          <span className="font-semibold text-blue-600">
            {currentWord.word}
          </span>
          ?
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type synonym here"
            className="w-full border px-5 py-3 rounded-lg text-lg"
            required
          />
          <button
            type="submit"
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 text-lg"
          >
            Check
          </button>
        </form>

        <p className="mt-6 font-bold text-black text-2xl">Score: {score}</p>

        {feedback && (
          <div className="mt-6 text-xl font-semibold">
            <p
              className={
                feedback.includes("Correct")
                  ? "text-green-600"
                  : "text-red-600"
              }
            >
              {feedback}
            </p>
            {feedback.includes("Correct") && extraSynonym && (
              <p className="text-blue-500 text-lg mt-3">
                Another synonym of <strong>{lastWord.word}</strong>:{" "}
                <em>{extraSynonym}</em>
              </p>
            )}
            <p className="text-gray-500 text-base mt-2">
              Previous word: <strong>{lastWord.word}</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SynonymGame;
