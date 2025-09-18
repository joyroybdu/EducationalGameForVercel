// src/App.jsx
import React, { useState, useEffect } from "react";

// Simplified data: elements with groups and a simple quiz question per element
const ELEMENTS = [
  { symbol: "H", name: "Hydrogen", group: "Nonmetals", question: "What is H's atomic number?", answer: "1" },
  { symbol: "Li", name: "Lithium", group: "Alkali Metals", question: "What group does Lithium belong to?", answer: "Alkali Metals" },
  { symbol: "Na", name: "Sodium", group: "Alkali Metals", question: "Is Sodium a metal? (yes/no)", answer: "yes" },
  { symbol: "He", name: "Helium", group: "Noble Gases", question: "Is Helium reactive? (yes/no)", answer: "no" },
  { symbol: "Ne", name: "Neon", group: "Noble Gases", question: "Neon is a ___ gas?", answer: "noble" },
  { symbol: "Mg", name: "Magnesium", group: "Alkaline Earth Metals", question: "Is Magnesium an alkaline earth metal? (yes/no)", answer: "yes" },
];


const GROUPS = {
  "Alkali Metals": 2,
  "Alkaline Earth Metals": 1,
  "Noble Gases": 2,
  "Nonmetals": 1,
};

function MiniQuiz() {
  const [selectedElement, setSelectedElement] = useState(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [completedElements, setCompletedElements] = useState({});
  const [earnedBadges, setEarnedBadges] = useState({});


  const handleSubmitAnswer = () => {
    if (!selectedElement) return;

    if (userAnswer.trim().toLowerCase() === selectedElement.answer.toLowerCase()) {
      alert("Correct!");
      setCompletedElements(prev => ({ ...prev, [selectedElement.symbol]: true }));
      setSelectedElement(null);
      setUserAnswer("");
    } else {
      alert("Try again!");
    }
  };

  
  useEffect(() => {
    let newBadges = { ...earnedBadges };
    for (const group in GROUPS) {
      const groupElements = ELEMENTS.filter(e => e.group === group);
      const completedCount = groupElements.filter(e => completedElements[e.symbol]).length;
      if (completedCount === GROUPS[group]) {
        newBadges[group] = true;
      } else {
        newBadges[group] = false;
      }
    }


    const allBadgesEarned = Object.values(newBadges).every(val => val === true);
    newBadges["Chemistry Master"] = allBadgesEarned;

    setEarnedBadges(newBadges);
  }, [completedElements]);

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h1>Chemistry Element Explorer</h1>

      {/* Periodic Table */}
      <div style={{ display: "flex", flexWrap: "wrap", maxWidth: 400 }}>
        {ELEMENTS.map(el => (
          <button
            key={el.symbol}
            disabled={completedElements[el.symbol]}
            onClick={() => setSelectedElement(el)}
            style={{
              width: 60,
              height: 60,
              margin: 5,
              fontSize: 16,
              backgroundColor: completedElements[el.symbol] ? "#8bc34a" : "#e0e0e0",
              cursor: completedElements[el.symbol] ? "default" : "pointer",
              borderRadius: 8,
            }}
            title={`${el.name} (${el.group})`}
          >
            {el.symbol}
          </button>
        ))}
      </div>

      {/* Quiz Section */}
      {selectedElement && (
        <div style={{ marginTop: 20 }}>
          <h3>
            {selectedElement.name} Quiz
          </h3>
          <p>{selectedElement.question}</p>
          <input
            type="text"
            value={userAnswer}
            onChange={e => setUserAnswer(e.target.value)}
            placeholder="Your answer"
          />
          <button onClick={handleSubmitAnswer} style={{ marginLeft: 10 }}>
            Submit
          </button>
          <button onClick={() => setSelectedElement(null)} style={{ marginLeft: 10 }}>
            Cancel
          </button>
        </div>
      )}

      {/* Badges */}
      <div style={{ marginTop: 40 }}>
        <h2>Your Badges</h2>
        {Object.keys(earnedBadges).length === 0 && <p>No badges earned yet.</p>}
        <ul>
          {Object.entries(earnedBadges).map(([badge, earned]) => (
            earned && (
              <li key={badge} style={{ color: badge === "Chemistry Master" ? "#d32f2f" : "#388e3c", fontWeight: "bold" }}>
                🏅 {badge}
              </li>
            )
          ))}
        </ul>
      </div>
    </div>
  );
}

export default MiniQuiz;
