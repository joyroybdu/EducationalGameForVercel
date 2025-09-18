import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/hero.css'; 
import englishImage from '../../assets/cards/english.png';
import physicsImage from '../../assets/cards/physics.png';
import chemistryImage from '../../assets/cards/chemistry.png';
import mathImage from '../../assets/cards/math.jpg';
import generalImage from '../../assets/cards/general.png';
import bangla from '../../assets/cards/bangla.png';

const cards = [
  { id: 1, image: englishImage, title: "Learn English with Games", category: "English" },
  { id: 6, image:bangla, title: "বাংলায় বিভিন্ন রকম মজার গেম খেলো", category: "Bangla" },
  { id: 2, image: mathImage, title: "Math Challenges: Solve Problems to Unlock New Levels", category: "Math" },
  { id: 3, image: physicsImage, title: "Physics Adventure: Learn Physics by Playing", category: "Physics" },
  { id: 4, image: chemistryImage, title: "Play and Learn Chemistry", category: "Chemistry" },
  { id: 5, image: generalImage, title: "More You play, More You Learn", category: "General" },
];

const HeroSection = () => {
  const navigate = useNavigate();
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Toggle fadeOut state every 3 seconds
    const interval = setInterval(() => {
      setFadeOut(prev => !prev);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleCardClick = (category) => {
    navigate(`/${category.toLowerCase()}`);
  };

  return (
    <section id="hero-section" className="hero-section">
      <main className="container">
        <div className="cards-grid">
          {cards.map(({ id, title, category, image }) => (
            <div
              key={id}
              role="button"
              tabIndex={0}
              onClick={() => handleCardClick(category)}
              onKeyDown={(e) => e.key === 'Enter' && handleCardClick(category)}
              className="card"
            >
              {/* Image with fade effect */}
              <img
                src={image}
                alt={title}
                className={`card-image ${fadeOut ? 'fade-out' : 'fade-in'}`}
                draggable={false}
              />
              <div className="category">{category}</div>
              <h3 className="title">{title}</h3>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleCardClick(category);
                }}
                className="play-btn"
                aria-label={`Play now - ${category}`}
              >
                ▶ Play Now
              </button>
            </div>
          ))}
        </div>
      </main>
    </section>
  );
};

export default HeroSection;
