import React from 'react';
import './TopGames.css';

// Import your game images
import game1 from './images/game1.png';
import game2 from './images/game2.png'; // example second game
import game3 from './images/game3.png'; // example third game
import game4 from './images/game4.png'; // example fourth game
import maze from './images/maze.png'; // example fifth game
import equation from './images/equation.png'; // Number Maze game image
import banglaEquation from './images/FEbangla.png'; // Bangla Equation game image
import findword from './images/findword.png'; // Find Words game image
import banglawords from './images/banglawords.png'; // Find Words game image
import snake from './images/snake.png'; // Snake Game image
import solar from './images/solar.png'; // Solar System game image
import colorgame from './images/colorgame.png'; // Color Game image
import banglasnake from './images/banglasnake.png'; // Bangla Snake Game image
const games = [
  { 
    name: "Catchword", 
    img: game1, 
    link: "/catchword", 
    details: "Catch the right words!" 
  },
  { 
    name: "স্বরবর্ণ ", 
    img: game2, 
    link: "/soroborno", 
    details: "সঠিক শব্দগুলি ধরো স্বরবর্ণ দিয়ে" 
  },
  { 
    name: "ব্যঞ্জনবর্ণ ", 
    img: game3, 
    link: "/benjon", 
    details: "ব্যঞ্জনবর্ণ একটি মজার শব্দ খেলা।" 
  },
  //  { 
  //   name: "Ballon Math ", 
  //   img: game4, 
  //   link: "/balloonmath", 
  //   details: "Ballon Math is a fun math game where you pop balloons to solve math problems." 
  // },
 { 
    name: "Number Maze", 
    img: maze, 
    link: "/numbermaze", 
    details: "Navigate the maze to collect numbers." 
  },
   { 
    name: "Find Equation", 
    img: equation, 
    link: "/findequation", 
    details: "Solve the equation by finding the correct numbers." 
  },
  { 
    name: "সঠিক সংখ্যাটি খোঁজো ", 
    img: banglaEquation, 
    link: "/findbanglaequation", 
    details: "প্লেয়ারকে এদিকে সরাও এবং সঠিক সংখ্যাগুলো বের কর" 
  },
  { 
    name: "Find Words ", 
    img: findword, 
    link: "/findwords", 
    details: "Solve the puzzle by finding the correct words." 
  },
   { 
    name: "বাংলা শব্দ খোঁজো ", 
    img: banglawords, 
    link: "/findbanglawords", 
    details: "প্লেয়ারকে সরাও এবং সঠিক বাংলা শব্দটি খোঁজো " 
  },
  { 
    name: "Soloar System", 
    img: solar, 
    link: "/solarsystem", 
    details: "Play with the solar system" 
  },
   { 
    name: "Learn With Snake Game", 
    img: snake, 
    link: "/snakegame", 
    details: "Play with the snake and learn" 
  },
  { 
    name: "সাপ গেম ", 
    img: banglasnake, 
    link: "/banglasnakegame", 
    details: "সাপ খেলো এবং শেখো " 
  },
   { 
    name: "Color Game", 
    img: colorgame, 
    link: "/colorgame", 
    details: "Learn colors with fun" 
  },
];

const TopGames = () => {
  return (
    <div className="top-games-wrapper">
      <h1 className="top-games-banner">Top Games</h1>
      <div className="top-games-container">
        {games.map((game, index) => (
          <div key={index} className="game-wrapper">
            <a href={game.link} className="game-link">
              <div className="game-card">
                <img src={game.img} alt={game.name} className="game-image" />
              </div>
            </a>
            <div className="game-tooltip">
              <strong>{game.name}</strong>
              <p>{game.details}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TopGames;
