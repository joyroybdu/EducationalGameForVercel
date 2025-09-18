import React from 'react';
import {  Routes, Route } from 'react-router-dom';
import './App.css';

import Home from './components/pages/Home';
import About from './components/pages/About';
import Math from './components/math/Math';
import Physics from './components/physics/Physics';
import Chemistry from './components/chemistry/Chemistry';
import English from './components/english/English';
import Bangla from './components/Bangla/Bangla';
import General from './components/General/General';
import MathQuiz from './components/math/math_quiz/MathQuiz';
import Equation from './components/math/equation/Equation';
import SynonymGame from './components/english/synonym/SynonymGame';
import SpellingScramble from './components/english/wordscrambled/SpellingScramble';
import Dictonary from './components/english/dictonary/Dictonary';

import NewtonLow from './components/physics/NewtonLaw/NewtonLow';
import MoleculeGame from './components/chemistry/MoliCuleGame/MoliculeGame';
import PictureOfTheDay from './components/General/PictureOfTheDay';

import Auth from './pages/Auth';
import CatchWord from './Game/CatchWord/CatchWord';
import Soroborno from './Game/CatchWord/Soroborno';
import Benjon from './Game/CatchWord/Benjon';
import BalloonMath from './Game/CatchWord/BalloonMath';
import NumberMazeGame from './Game/NumberMaze/NumberMazeGame';
import FindEquation from './Game/FindEquation/FindEquation';
import FEBangla from './Game/FEBangla/FEBangla';
import FindWord from './Game/FindWord/FindWord';
import FindBanglaWord from './Game/FindWordBangla/FindBanglaWord';
import SolarSystem from './3D/SolarSystem';
import SnakeGame from './3D/SnakeGame';
import BanglaSnakeGame from './3D/BanglaSnakeGame';
import ColorGame from './Game/ColorGame/ColorGame';







const App = () => {
  return (
    
      <Routes>
        <Route path="/home" element={<Home/>} />

        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        
        {/* Subject Routes */}
        <Route path="/bangla" element={<Bangla />} />

        <Route path="/math" element={<Math />}> </Route>
          <Route path="math-quiz" element={<MathQuiz/>} />
             
          <Route path="equation-solver" element={<Equation />} />
      <Route path="synonym-game" element={<SynonymGame />} />


<Route path="spelling-scramble" element={<SpellingScramble/>} />

<Route path="dictonary" element={<Dictonary/>} />
     
        <Route path="/physics" element={<Physics />} />
         <Route path="/newton-low" element={<NewtonLow/>} />
         <Route path="/molicule-game" element={<MoleculeGame/>}/>
          

        <Route path="/chemistry" element={<Chemistry />} />
        <Route path="/english" element={<English />} />
        <Route path="/general" element={<General />} />
        
    <Route path="/PictureOfTheDay" element={<PictureOfTheDay/>} />
    <Route path="/auth" element={<Auth/>} />

  {/* Phaser Games */}

<Route path="/catchword" element={<CatchWord/>} />
<Route path="/soroborno" element={<Soroborno/>} />
<Route path="/benjon" element={<Benjon/>} />
        <Route path="/balloonmath" element={<BalloonMath />} />
        <Route path="/numbermaze" element={<NumberMazeGame />} />
        <Route path="/findequation" element={<FindEquation />} />
        <Route path="/findbanglaequation" element={<FEBangla />} />
        <Route path="/findwords" element={<FindWord />} />
        <Route path="/findbanglawords" element={<FindBanglaWord/>} />
        <Route path="/solarsystem" element={<SolarSystem />} />
        <Route path="/snakegame" element={<SnakeGame />} />
        <Route path="/banglasnakegame" element={<BanglaSnakeGame />} />
        {/* New Color Game Route */}
        <Route path="/colorgame" element={<ColorGame />} />

      </Routes>
  
  );
};

export default App;
