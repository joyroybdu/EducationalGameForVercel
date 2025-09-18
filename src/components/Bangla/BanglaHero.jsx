import React from "react";
import { useNavigate } from "react-router-dom";

import soroborno from "./images/soroborno.png";
import benjon from "./images/benjon.png";
import banglanumber from"./images/equation.png";
import banglawords from "./images/banglawords.png";


const cards = [
     { id: 1, title: "স্বরবর্ণ নিয়ে বিভিন্ন রকম শব্দ ধরো ", gameName: "soroborno", image:soroborno, description: "বাংলায় বিভিন্ন রকম মজার গেম খেলো" },
      { id: 2, title: "ব্যঞ্জনবর্ণ দিয়ে বিভিন্ন রকম শব্দ  ঝুড়িতে ফেলো", gameName: "benjon", image:benjon, description: "বাংলায় বিভিন্ন রকম মজার গেম খেলো" },
                  { id: 3, title: "বিভিন্ন রকম বাংলা শব্দ গুলো ঘুরে ঘুরে ধরো", gameName: "findbanglawords", image:banglawords, description: "বাংলায় বিভিন্ন রকম মজার গেম খেলো" },
            { id: 4, title: "ঘুরে ঘুরে যোগ বিয়োগ গুন ভাগ কর", gameName: "findbanglaequation", image:banglanumber, description: "বাংলায় বিভিন্ন রকম মজার গেম খেলো" },

];

const BanglaHero = () => {
  const navigate = useNavigate();

  const handleCardClick = (gameName) => {
    navigate(`/${gameName}`);
  };

  return (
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
  );
};

export default BanglaHero;
