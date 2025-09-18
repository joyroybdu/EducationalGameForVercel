import React from 'react';
import { useNavigate } from 'react-router-dom';
import math1 from '../../assets/math/math1.jpg';
import math2 from '../../assets/math/math2.jpg';


const cards = [
  {
    id: 1,
    title: "Quick Math Quiz: Boost Your Speed & Accuracy",
    gameName: "math-quiz",
    image: math1,
    description: "Test your mental math skills with timed challenges. Perfect for improving calculation speed and accuracy."
  },
  {
    id: 2,
    title: "Equation Solver",
    gameName: "equation-solver",
    image: math2,
    description: "Practice solving algebraic equations of varying difficulty levels with step-by-step guidance."
  },
  {
    id: 3,
    title: "Number Maze",
    gameName: "numbermaze",
    image: math2,
    description: "Navigate through a maze of numbers and solve equations to find the exit."
  },
 
];

const MathHero = () => {
  const navigate = useNavigate();

  const handleCardClick = (gameName) => {
    navigate(`/${gameName}`);
  };

  return (
    <>
     <main className="p-6 max-w-6xl mx-auto">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((element) => (
          <div
            key={element.id}
            onClick={() => handleCardClick(element.gameName)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && handleCardClick(element.gameName)}
            className="relative overflow-hidden rounded-3xl cursor-pointer group shadow-md border-2 border-gray-300 transition-all duration-500"
          >
            {/* Card Image */}
            <img
              src={element.image}
              alt={element.title}
              className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Glassy Overlay on Hover */}
            <div className="absolute inset-0 bg-white/20 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-center items-center text-center p-5">
              <p className="text-sm text-blue-200 mb-2 capitalize">
                {element.gameName.replace(/-/g, " ")}
              </p>
              <h3 className="text-xl font-bold text-white drop-shadow-lg">
                {element.title}
              </h3>
            </div>

            <style>{`
              .group:hover img {
                filter: brightness(0.8);
              }
            `}</style>
          </div>
        ))}
      </div>
    </main>
      
    </>
  );
};

export default MathHero;