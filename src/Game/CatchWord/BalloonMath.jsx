import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import './css/BalloonMath.css'; // Import your CSS for styling
import { useNavigate } from 'react-router-dom';

const BalloonMath = () => {
  const gameRef = useRef(null);
  const [score, setScore] = useState(0);
  const [currentRound, setCurrentRound] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [history, setHistory] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);

  const navigate = useNavigate();

  // Game rounds data
  const rounds = 
[
  [
    { "question": "2 + 3", "answer": 5, "type": "addition" },
    { "question": "7 - 2", "answer": 5, "type": "subtraction" },
    { "question": "3 × 4", "answer": 12, "type": "multiplication" },
    { "question": "10 ÷ 2", "answer": 5, "type": "division" },
    { "question": "5 + 7", "answer": 12, "type": "addition" },
    { "question": "9 - 4", "answer": 5, "type": "subtraction" }
  ],
  [
    { "question": "8 + 6", "answer": 14, "type": "addition" },
    { "question": "15 - 7", "answer": 8, "type": "subtraction" },
    { "question": "4 × 5", "answer": 20, "type": "multiplication" },
    { "question": "18 ÷ 3", "answer": 6, "type": "division" },
    { "question": "9 + 8", "answer": 17, "type": "addition" },
    { "question": "12 - 5", "answer": 7, "type": "subtraction" }
  ],
  [
    { "question": "5 + 9", "answer": 14, "type": "addition" },
    { "question": "11 - 6", "answer": 5, "type": "subtraction" },
    { "question": "6 × 3", "answer": 18, "type": "multiplication" },
    { "question": "16 ÷ 4", "answer": 4, "type": "division" },
    { "question": "7 + 4", "answer": 11, "type": "addition" },
    { "question": "13 - 8", "answer": 5, "type": "subtraction" }
  ],
  [
    { "question": "8 + 3", "answer": 11, "type": "addition" },
    { "question": "14 - 9", "answer": 5, "type": "subtraction" },
    { "question": "7 × 2", "answer": 14, "type": "multiplication" },
    { "question": "20 ÷ 5", "answer": 4, "type": "division" },
    { "question": "6 + 6", "answer": 12, "type": "addition" },
    { "question": "10 - 3", "answer": 7, "type": "subtraction" }
  ],
  [
    { "question": "9 + 7", "answer": 16, "type": "addition" },
    { "question": "18 - 9", "answer": 9, "type": "subtraction" },
    { "question": "5 × 6", "answer": 30, "type": "multiplication" },
    { "question": "24 ÷ 6", "answer": 4, "type": "division" },
    { "question": "8 + 5", "answer": 13, "type": "addition" },
    { "question": "17 - 8", "answer": 9, "type": "subtraction" }
  ],
  [
    { "question": "10 + 2", "answer": 12, "type": "addition" },
    { "question": "16 - 7", "answer": 9, "type": "subtraction" },
    { "question": "8 × 4", "answer": 32, "type": "multiplication" },
    { "question": "25 ÷ 5", "answer": 5, "type": "division" },
    { "question": "11 + 3", "answer": 14, "type": "addition" },
    { "question": "19 - 10", "answer": 9, "type": "subtraction" }
  ],
  [
    { "question": "12 + 5", "answer": 17, "type": "addition" },
    { "question": "20 - 6", "answer": 14, "type": "subtraction" },
    { "question": "9 × 3", "answer": 27, "type": "multiplication" },
    { "question": "30 ÷ 5", "answer": 6, "type": "division" },
    { "question": "13 + 4", "answer": 17, "type": "addition" },
    { "question": "21 - 8", "answer": 13, "type": "subtraction" }
  ],
  [
    { "question": "15 + 8", "answer": 23, "type": "addition" },
    { "question": "24 - 9", "answer": 15, "type": "subtraction" },
    { "question": "10 × 6", "answer": 60, "type": "multiplication" },
    { "question": "36 ÷ 6", "answer": 6, "type": "division" },
    { "question": "16 + 7", "answer": 23, "type": "addition" },
    { "question": "25 - 11", "answer": 14, "type": "subtraction" }
  ],
  [
    { "question": "18 + 9", "answer": 27, "type": "addition" },
    { "question": "28 - 12", "answer": 16, "type": "subtraction" },
    { "question": "11 × 5", "answer": 55, "type": "multiplication" },
    { "question": "40 ÷ 8", "answer": 5, "type": "division" },
    { "question": "19 + 6", "answer": 25, "type": "addition" },
    { "question": "30 - 13", "answer": 17, "type": "subtraction" }
  ],
  [
    { "question": "20 + 7", "answer": 27, "type": "addition" },
    { "question": "32 - 15", "answer": 17, "type": "subtraction" },
    { "question": "12 × 4", "answer": 48, "type": "multiplication" },
    { "question": "42 ÷ 7", "answer": 6, "type": "division" },
    { "question": "21 + 8", "answer": 29, "type": "addition" },
    { "question": "35 - 18", "answer": 17, "type": "subtraction" }
  ],
  [
    { "question": "25 + 10", "answer": 35, "type": "addition" },
    { "question": "38 - 11", "answer": 27, "type": "subtraction" },
    { "question": "13 × 3", "answer": 39, "type": "multiplication" },
    { "question": "48 ÷ 6", "answer": 8, "type": "division" },
    { "question": "28 + 12", "answer": 40, "type": "addition" },
    { "question": "40 - 14", "answer": 26, "type": "subtraction" }
  ],
  [
    { "question": "30 + 15", "answer": 45, "type": "addition" },
    { "question": "42 - 16", "answer": 26, "type": "subtraction" },
    { "question": "14 × 5", "answer": 70, "type": "multiplication" },
    { "question": "50 ÷ 10", "answer": 5, "type": "division" },
    { "question": "35 + 18", "answer": 53, "type": "addition" },
    { "question": "45 - 20", "answer": 25, "type": "subtraction" }
  ],
  [
    { "question": "40 + 20", "answer": 60, "type": "addition" },
    { "question": "50 - 25", "answer": 25, "type": "subtraction" },
    { "question": "15 × 6", "answer": 90, "type": "multiplication" },
    { "question": "60 ÷ 12", "answer": 5, "type": "division" },
    { "question": "45 + 25", "answer": 70, "type": "addition" },
    { "question": "55 - 30", "answer": 25, "type": "subtraction" }
  ],
  [
    { "question": "50 + 30", "answer": 80, "type": "addition" },
    { "question": "65 - 35", "answer": 30, "type": "subtraction" },
    { "question": "16 × 7", "answer": 112, "type": "multiplication" },
    { "question": "72 ÷ 8", "answer": 9, "type": "division" },
    { "question": "55 + 35", "answer": 90, "type": "addition" },
    { "question": "70 - 40", "answer": 30, "type": "subtraction" }
  ],
  [
    { "question": "60 + 40", "answer": 100, "type": "addition" },
    { "question": "75 - 45", "answer": 30, "type": "subtraction" },
    { "question": "18 × 5", "answer": 90, "type": "multiplication" },
    { "question": "80 ÷ 16", "answer": 5, "type": "division" },
    { "question": "65 + 45", "answer": 110, "type": "addition" },
    { "question": "85 - 50", "answer": 35, "type": "subtraction" }
  ],
  [
    { "question": "70 + 50", "answer": 120, "type": "addition" },
    { "question": "90 - 55", "answer": 35, "type": "subtraction" },
    { "question": "19 × 4", "answer": 76, "type": "multiplication" },
    { "question": "96 ÷ 12", "answer": 8, "type": "division" },
    { "question": "75 + 55", "answer": 130, "type": "addition" },
    { "question": "100 - 60", "answer": 40, "type": "subtraction" }
  ],
  [
    { "question": "80 + 60", "answer": 140, "type": "addition" },
    { "question": "105 - 65", "answer": 40, "type": "subtraction" },
    { "question": "20 × 8", "answer": 160, "type": "multiplication" },
    { "question": "108 ÷ 9", "answer": 12, "type": "division" },
    { "question": "85 + 65", "answer": 150, "type": "addition" },
    { "question": "110 - 70", "answer": 40, "type": "subtraction" }
  ],
  [
    { "question": "90 + 70", "answer": 160, "type": "addition" },
    { "question": "120 - 75", "answer": 45, "type": "subtraction" },
    { "question": "25 × 6", "answer": 150, "type": "multiplication" },
    { "question": "120 ÷ 10", "answer": 12, "type": "division" },
    { "question": "95 + 75", "answer": 170, "type": "addition" },
    { "question": "130 - 80", "answer": 50, "type": "subtraction" }
  ],
  [
    { "question": "100 + 80", "answer": 180, "type": "addition" },
    { "question": "140 - 85", "answer": 55, "type": "subtraction" },
    { "question": "30 × 7", "answer": 210, "type": "multiplication" },
    { "question": "132 ÷ 11", "answer": 12, "type": "division" },
    { "question": "105 + 85", "answer": 190, "type": "addition" },
    { "question": "150 - 90", "answer": 60, "type": "subtraction" }
  ],
  [
    { "question": "110 + 90", "answer": 200, "type": "addition" },
    { "question": "160 - 95", "answer": 65, "type": "subtraction" },
    { "question": "32 × 5", "answer": 160, "type": "multiplication" },
    { "question": "144 ÷ 12", "answer": 12, "type": "division" },
    { "question": "115 + 95", "answer": 210, "type": "addition" },
    { "question": "170 - 100", "answer": 70, "type": "subtraction" }
  ],
  [
    { "question": "120 + 100", "answer": 220, "type": "addition" },
    { "question": "180 - 105", "answer": 75, "type": "subtraction" },
    { "question": "35 × 8", "answer": 280, "type": "multiplication" },
    { "question": "156 ÷ 13", "answer": 12, "type": "division" },
    { "question": "125 + 105", "answer": 230, "type": "addition" },
    { "question": "190 - 110", "answer": 80, "type": "subtraction" }
  ],
  [
    { "question": "130 + 110", "answer": 240, "type": "addition" },
    { "question": "200 - 115", "answer": 85, "type": "subtraction" },
    { "question": "40 × 9", "answer": 360, "type": "multiplication" },
    { "question": "168 ÷ 14", "answer": 12, "type": "division" },
    { "question": "135 + 115", "answer": 250, "type": "addition" },
    { "question": "210 - 120", "answer": 90, "type": "subtraction" }
  ],
  [
    { "question": "150 + 120", "answer": 270, "type": "addition" },
    { "question": "220 - 125", "answer": 95, "type": "subtraction" },
    { "question": "42 × 6", "answer": 252, "type": "multiplication" },
    { "question": "180 ÷ 15", "answer": 12, "type": "division" },
    { "question": "155 + 125", "answer": 280, "type": "addition" },
    { "question": "230 - 130", "answer": 100, "type": "subtraction" }
  ],
  [
    { "question": "170 + 130", "answer": 300, "type": "addition" },
    { "question": "240 - 135", "answer": 105, "type": "subtraction" },
    { "question": "45 × 7", "answer": 315, "type": "multiplication" },
    { "question": "195 ÷ 13", "answer": 15, "type": "division" },
    { "question": "175 + 135", "answer": 310, "type": "addition" },
    { "question": "250 - 140", "answer": 110, "type": "subtraction" }
  ],
  [
    { "question": "200 + 140", "answer": 340, "type": "addition" },
    { "question": "260 - 145", "answer": 115, "type": "subtraction" },
    { "question": "50 × 8", "answer": 400, "type": "multiplication" },
    { "question": "210 ÷ 14", "answer": 15, "type": "division" },
    { "question": "205 + 145", "answer": 350, "type": "addition" },
    { "question": "270 - 150", "answer": 120, "type": "subtraction" }
  ],
  [
    { "question": "220 + 150", "answer": 370, "type": "addition" },
    { "question": "280 - 155", "answer": 125, "type": "subtraction" },
    { "question": "55 × 9", "answer": 495, "type": "multiplication" },
    { "question": "225 ÷ 15", "answer": 15, "type": "division" },
    { "question": "225 + 155", "answer": 380, "type": "addition" },
    { "question": "290 - 160", "answer": 130, "type": "subtraction" }
  ],
  [
    { "question": "250 + 160", "answer": 410, "type": "addition" },
    { "question": "300 - 165", "answer": 135, "type": "subtraction" },
    { "question": "60 × 10", "answer": 600, "type": "multiplication" },
    { "question": "240 ÷ 16", "answer": 15, "type": "division" },
    { "question": "255 + 165", "answer": 420, "type": "addition" },
    { "question": "310 - 170", "answer": 140, "type": "subtraction" }
  ],
  [
    { "question": "280 + 170", "answer": 450, "type": "addition" },
    { "question": "320 - 175", "answer": 145, "type": "subtraction" },
    { "question": "12 × 11", "answer": 132, "type": "multiplication" },
    { "question": "255 ÷ 17", "answer": 15, "type": "division" },
    { "question": "285 + 175", "answer": 460, "type": "addition" },
    { "question": "330 - 180", "answer": 150, "type": "subtraction" }
  ],
  [
    { "question": "300 + 180", "answer": 480, "type": "addition" },
    { "question": "340 - 185", "answer": 155, "type": "subtraction" },
    { "question": "13 × 12", "answer": 156, "type": "multiplication" },
    { "question": "270 ÷ 18", "answer": 15, "type": "division" },
    { "question": "305 + 185", "answer": 490, "type": "addition" },
    { "question": "350 - 190", "answer": 160, "type": "subtraction" }
  ],
  [
    { "question": "320 + 190", "answer": 510, "type": "addition" },
    { "question": "360 - 195", "answer": 165, "type": "subtraction" },
    { "question": "14 × 13", "answer": 182, "type": "multiplication" },
    { "question": "288 ÷ 12", "answer": 24, "type": "division" },
    { "question": "325 + 195", "answer": 520, "type": "addition" },
    { "question": "370 - 200", "answer": 170, "type": "subtraction" }
  ],
  [
    { "question": "350 + 200", "answer": 550, "type": "addition" },
    { "question": "380 - 205", "answer": 175, "type": "subtraction" },
    { "question": "15 × 14", "answer": 210, "type": "multiplication" },
    { "question": "300 ÷ 15", "answer": 20, "type": "division" },
    { "question": "355 + 205", "answer": 560, "type": "addition" },
    { "question": "390 - 210", "answer": 180, "type": "subtraction" }
  ],
  [
    { "question": "380 + 210", "answer": 590, "type": "addition" },
    { "question": "400 - 215", "answer": 185, "type": "subtraction" },
    { "question": "16 × 15", "answer": 240, "type": "multiplication" },
    { "question": "320 ÷ 16", "answer": 20, "type": "division" },
    { "question": "385 + 215", "answer": 600, "type": "addition" },
    { "question": "410 - 220", "answer": 190, "type": "subtraction" }
  ],
  [
    { "question": "400 + 220", "answer": 620, "type": "addition" },
    { "question": "420 - 225", "answer": 195, "type": "subtraction" },
    { "question": "17 × 16", "answer": 272, "type": "multiplication" },
    { "question": "340 ÷ 17", "answer": 20, "type": "division" },
    { "question": "405 + 225", "answer": 630, "type": "addition" },
    { "question": "430 - 230", "answer": 200, "type": "subtraction" }
  ],
  [
    { "question": "420 + 230", "answer": 650, "type": "addition" },
    { "question": "440 - 235", "answer": 205, "type": "subtraction" },
    { "question": "18 × 17", "answer": 306, "type": "multiplication" },
    { "question": "360 ÷ 18", "answer": 20, "type": "division" },
    { "question": "425 + 235", "answer": 660, "type": "addition" },
    { "question": "450 - 240", "answer": 210, "type": "subtraction" }
  ],
  [
    { "question": "450 + 240", "answer": 690, "type": "addition" },
    { "question": "460 - 245", "answer": 215, "type": "subtraction" },
    { "question": "19 × 18", "answer": 342, "type": "multiplication" },
    { "question": "380 ÷ 19", "answer": 20, "type": "division" },
    { "question": "455 + 245", "answer": 700, "type": "addition" },
    { "question": "470 - 250", "answer": 220, "type": "subtraction" }
  ],
  [
    { "question": "480 + 250", "answer": 730, "type": "addition" },
    { "question": "480 - 255", "answer": 225, "type": "subtraction" },
    { "question": "20 × 19", "answer": 380, "type": "multiplication" },
    { "question": "400 ÷ 20", "answer": 20, "type": "division" },
    { "question": "485 + 255", "answer": 740, "type": "addition" },
    { "question": "490 - 260", "answer": 230, "type": "subtraction" }
  ],
  [
    { "question": "500 + 260", "answer": 760, "type": "addition" },
    { "question": "500 - 265", "answer": 235, "type": "subtraction" },
    { "question": "21 × 20", "answer": 420, "type": "multiplication" },
    { "question": "420 ÷ 21", "answer": 20, "type": "division" },
    { "question": "505 + 265", "answer": 770, "type": "addition" },
    { "question": "510 - 270", "answer": 240, "type": "subtraction" }
  ],
  [
    { "question": "520 + 270", "answer": 790, "type": "addition" },
    { "question": "520 - 275", "answer": 245, "type": "subtraction" },
    { "question": "22 × 21", "answer": 462, "type": "multiplication" },
    { "question": "440 ÷ 22", "answer": 20, "type": "division" },
    { "question": "525 + 275", "answer": 800, "type": "addition" },
    { "question": "530 - 280", "answer": 250, "type": "subtraction" }
  ],
  [
    { "question": "550 + 280", "answer": 830, "type": "addition" },
    { "question": "540 - 285", "answer": 255, "type": "subtraction" },
    { "question": "23 × 22", "answer": 506, "type": "multiplication" },
    { "question": "460 ÷ 23", "answer": 20, "type": "division" },
    { "question": "555 + 285", "answer": 840, "type": "addition" },
    { "question": "550 - 290", "answer": 260, "type": "subtraction" }
  ],
  [
    { "question": "580 + 290", "answer": 870, "type": "addition" },
    { "question": "560 - 295", "answer": 265, "type": "subtraction" },
    { "question": "24 × 23", "answer": 552, "type": "multiplication" },
    { "question": "480 ÷ 24", "answer": 20, "type": "division" },
    { "question": "585 + 295", "answer": 880, "type": "addition" },
    { "question": "570 - 300", "answer": 270, "type": "subtraction" }
  ],
  [
    { "question": "600 + 300", "answer": 900, "type": "addition" },
    { "question": "580 - 305", "answer": 275, "type": "subtraction" },
    { "question": "25 × 24", "answer": 600, "type": "multiplication" },
    { "question": "500 ÷ 25", "answer": 20, "type": "division" },
    { "question": "605 + 305", "answer": 910, "type": "addition" },
    { "question": "590 - 310", "answer": 280, "type": "subtraction" }
  ],
  [
    { "question": "620 + 310", "answer": 930, "type": "addition" },
    { "question": "600 - 315", "answer": 285, "type": "subtraction" },
    { "question": "26 × 25", "answer": 650, "type": "multiplication" },
    { "question": "520 ÷ 26", "answer": 20, "type": "division" },
    { "question": "625 + 315", "answer": 940, "type": "addition" },
    { "question": "610 - 320", "answer": 290, "type": "subtraction" }
  ],
  [
    { "question": "650 + 320", "answer": 970, "type": "addition" },
    { "question": "620 - 325", "answer": 295, "type": "subtraction" },
    { "question": "27 × 26", "answer": 702, "type": "multiplication" },
    { "question": "540 ÷ 27", "answer": 20, "type": "division" },
    { "question": "655 + 325", "answer": 980, "type": "addition" },
    { "question": "630 - 330", "answer": 300, "type": "subtraction" }
  ],
  [
    { "question": "680 + 330", "answer": 1010, "type": "addition" },
    { "question": "640 - 335", "answer": 305, "type": "subtraction" },
    { "question": "28 × 27", "answer": 756, "type": "multiplication" },
    { "question": "560 ÷ 28", "answer": 20, "type": "division" },
    { "question": "685 + 335", "answer": 1020, "type": "addition" },
    { "question": "650 - 340", "answer": 310, "type": "subtraction" }
  ],
  [
    { "question": "700 + 340", "answer": 1040, "type": "addition" },
    { "question": "660 - 345", "answer": 315, "type": "subtraction" },
    { "question": "29 × 28", "answer": 812, "type": "multiplication" },
    { "question": "580 ÷ 29", "answer": 20, "type": "division" },
    { "question": "705 + 345", "answer": 1050, "type": "addition" },
    { "question": "670 - 350", "answer": 320, "type": "subtraction" }
  ],
  [
    { "question": "720 + 350", "answer": 1070, "type": "addition" },
    { "question": "680 - 355", "answer": 325, "type": "subtraction" },
    { "question": "30 × 29", "answer": 870, "type": "multiplication" },
    { "question": "600 ÷ 30", "answer": 20, "type": "division" },
    { "question": "725 + 355", "answer": 1080, "type": "addition" },
    { "question": "690 - 360", "answer": 330, "type": "subtraction" }
  ],
  [
    { "question": "750 + 360", "answer": 1110, "type": "addition" },
    { "question": "700 - 365", "answer": 335, "type": "subtraction" },
    { "question": "31 × 30", "answer": 930, "type": "multiplication" },
    { "question": "630 ÷ 30", "answer": 21, "type": "division" },
    { "question": "755 + 365", "answer": 1120, "type": "addition" },
    { "question": "710 - 370", "answer": 340, "type": "subtraction" }
  ],
  [
    { "question": "780 + 370", "answer": 1150, "type": "addition" },
    { "question": "720 - 375", "answer": 345, "type": "subtraction" },
    { "question": "32 × 31", "answer": 992, "type": "multiplication" },
    { "question": "660 ÷ 33", "answer": 20, "type": "division" },
    { "question": "785 + 375", "answer": 1160, "type": "addition" },
    { "question": "730 - 380", "answer": 350, "type": "subtraction" }
  ],
  [
    { "question": "800 + 380", "answer": 1180, "type": "addition" },
    { "question": "740 - 385", "answer": 355, "type": "subtraction" },
    { "question": "33 × 32", "answer": 1056, "type": "multiplication" },
    { "question": "680 ÷ 34", "answer": 20, "type": "division" },
    { "question": "805 + 385", "answer": 1190, "type": "addition" },
    { "question": "750 - 390", "answer": 360, "type": "subtraction" }
  ],
  [
    { "question": "820 + 390", "answer": 1210, "type": "addition" },
    { "question": "760 - 395", "answer": 365, "type": "subtraction" },
    { "question": "34 × 33", "answer": 1122, "type": "multiplication" },
    { "question": "700 ÷ 35", "answer": 20, "type": "division" },
    { "question": "825 + 395", "answer": 1220, "type": "addition" },
    { "question": "770 - 400", "answer": 370, "type": "subtraction" }
  ],
  [
    { "question": "850 + 400", "answer": 1250, "type": "addition" },
    { "question": "780 - 405", "answer": 375, "type": "subtraction" },
    { "question": "35 × 34", "answer": 1190, "type": "multiplication" },
    { "question": "720 ÷ 36", "answer": 20, "type": "division" },
    { "question": "855 + 405", "answer": 1260, "type": "addition" },
    { "question": "790 - 410", "answer": 380, "type": "subtraction" }
  ],
  [
    { "question": "880 + 410", "answer": 1290, "type": "addition" },
    { "question": "800 - 415", "answer": 385, "type": "subtraction" },
    { "question": "36 × 35", "answer": 1260, "type": "multiplication" },
    { "question": "750 ÷ 30", "answer": 25, "type": "division" },
    { "question": "885 + 415", "answer": 1300, "type": "addition" },
    { "question": "810 - 420", "answer": 390, "type": "subtraction" }
  ],
  [
    { "question": "900 + 420", "answer": 1320, "type": "addition" },
    { "question": "820 - 425", "answer": 395, "type": "subtraction" },
    { "question": "37 × 36", "answer": 1332, "type": "multiplication" },
    { "question": "780 ÷ 39", "answer": 20, "type": "division" },
    { "question": "905 + 425", "answer": 1330, "type": "addition" },
    { "question": "830 - 430", "answer": 400, "type": "subtraction" }
  ],
  [
    { "question": "920 + 430", "answer": 1350, "type": "addition" },
    { "question": "840 - 435", "answer": 405, "type": "subtraction" },
    { "question": "38 × 37", "answer": 1406, "type": "multiplication" },
    { "question": "800 ÷ 40", "answer": 20, "type": "division" },
    { "question": "925 + 435", "answer": 1360, "type": "addition" },
    { "question": "850 - 440", "answer": 410, "type": "subtraction" }
  ],
  [
    { "question": "950 + 440", "answer": 1390, "type": "addition" },
    { "question": "860 - 445", "answer": 415, "type": "subtraction" },
    { "question": "39 × 38", "answer": 1482, "type": "multiplication" },
    { "question": "840 ÷ 42", "answer": 20, "type": "division" },
    { "question": "955 + 445", "answer": 1400, "type": "addition" },
    { "question": "870 - 450", "answer": 420, "type": "subtraction" }
  ],
  [
    { "question": "980 + 450", "answer": 1430, "type": "addition" },
    { "question": "880 - 455", "answer": 425, "type": "subtraction" },
    { "question": "40 × 39", "answer": 1560, "type": "multiplication" },
    { "question": "880 ÷ 44", "answer": 20, "type": "division" },
    { "question": "985 + 455", "answer": 1440, "type": "addition" },
    { "question": "890 - 460", "answer": 430, "type": "subtraction" }
  ],
  [
    { "question": "1000 + 460", "answer": 1460, "type": "addition" },
    { "question": "900 - 465", "answer": 435, "type": "subtraction" },
    { "question": "41 × 40", "answer": 1640, "type": "multiplication" },
    { "question": "900 ÷ 45", "answer": 20, "type": "division" },
    { "question": "1005 + 465", "answer": 1470, "type": "addition" },
    { "question": "910 - 470", "answer": 440, "type": "subtraction" }
  ],
  [
    { "question": "1020 + 470", "answer": 1490, "type": "addition" },
    { "question": "920 - 475", "answer": 445, "type": "subtraction" },
    { "question": "42 × 41", "answer": 1722, "type": "multiplication" },
    { "question": "920 ÷ 46", "answer": 20, "type": "division" },
    { "question": "1025 + 475", "answer": 1500, "type": "addition" },
    { "question": "930 - 480", "answer": 450, "type": "subtraction" }
  ],
  [
    { "question": "1050 + 480", "answer": 1530, "type": "addition" },
    { "question": "940 - 485", "answer": 455, "type": "subtraction" },
    { "question": "43 × 42", "answer": 1806, "type": "multiplication" },
    { "question": "950 ÷ 50", "answer": 19, "type": "division" },
    { "question": "1055 + 485", "answer": 1540, "type": "addition" },
    { "question": "950 - 490", "answer": 460, "type": "subtraction" }
  ],
  [
    { "question": "1080 + 490", "answer": 1570, "type": "addition" },
    { "question": "960 - 495", "answer": 465, "type": "subtraction" },
    { "question": "44 × 43", "answer": 1892, "type": "multiplication" },
    { "question": "980 ÷ 49", "answer": 20, "type": "division" },
    { "question": "1085 + 495", "answer": 1580, "type": "addition" },
    { "question": "970 - 500", "answer": 470, "type": "subtraction" }
  ],
  [
    { "question": "1100 + 500", "answer": 1600, "type": "addition" },
    { "question": "980 - 505", "answer": 475, "type": "subtraction" },
    { "question": "45 × 44", "answer": 1980, "type": "multiplication" },
    { "question": "1000 ÷ 50", "answer": 20, "type": "division" },
    { "question": "1105 + 505", "answer": 1610, "type": "addition" },
    { "question": "990 - 510", "answer": 480, "type": "subtraction" }
  ]
];

  // Balloon colors
  const balloonColors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];

  useEffect(() => {
    const config = {
      type: Phaser.AUTO,
      width: 800,
      height: 400,
      parent: 'game-container',
      scene: {
        preload: preload,
        create: create,
        update: update
      }
    };

    let game = new Phaser.Game(config);

    function preload() {
      this.load.image('balloon', 'https://labs.phaser.io/assets/sprites/balloon.png');
    }

    function create() {
      // Create balloons for the current round
      createBalloons.call(this);
    }

    function update() {
      // Game update logic if needed
    }

    function createBalloons() {
      // Clear existing balloons
      this.children.each(child => {
        if (child.isBalloon) {
          child.destroy();
        }
      });

      const questions = rounds[currentRound];
      
      questions.forEach((q, index) => {
        const x = 100 + (index % 3) * 200;
        const y = 100 + Math.floor(index / 3) * 150;
        const color = balloonColors[index % balloonColors.length];
        
        const balloon = this.add.circle(x, y, 50, color)
          .setInteractive()
          .setDataEnabled();
        
        balloon.isBalloon = true;
        balloon.setData('question', q.question);
        balloon.setData('answer', q.answer);
        
        balloon.on('pointerdown', () => {
          // Pop the balloon
          balloon.destroy();
          
          // Set the current question
          setCurrentQuestion({
            text: q.question,
            answer: q.answer
          });
          
          // Clear feedback
          setFeedback('');
        });
      });
    }

    gameRef.current = game;

    return () => {
      game.destroy(true);
    };
  }, [currentRound]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!currentQuestion) {
      setFeedback('Please pop a balloon first!');
      return;
    }
    
    const userAnswerNum = parseFloat(userAnswer);
    const isCorrect = userAnswerNum === currentQuestion.answer;
    
    if (isCorrect) {
      setScore(score + 10);
      setFeedback('Correct! +10 points');
    } else {
      setFeedback(`Incorrect! The correct answer is ${currentQuestion.answer}`);
    }
    
    // Add to history
    setHistory([...history, {
      question: currentQuestion.text,
      userAnswer: userAnswer,
      correctAnswer: currentQuestion.answer,
      isCorrect: isCorrect,
      round: currentRound + 1
    }]);
    
    // Reset
    setUserAnswer('');
    setCurrentQuestion(null);
  };

  const goToNextRound = () => {
    if (currentRound < rounds.length - 1) {
      setCurrentRound(currentRound + 1);
      setCurrentQuestion(null);
      setFeedback('');
    }
  };

  const goToPrevRound = () => {
    if (currentRound > 0) {
      setCurrentRound(currentRound - 1);
      setCurrentQuestion(null);
      setFeedback('');
    }
  };

  return (
    <div className="game-container">
      <h1>Click Bubbles To See Questions </h1>
      
      <div className="game-display">
        <div id="game-container" style={{ width: '780px', height: '400px', margin: '0 auto' }}></div>
        
        <div className="game-ui">
          <div className="score-display">
            <h2>Score: {score}</h2>
            <p>Round: {currentRound + 1} of {rounds.length}</p>
          </div>
          
          {currentQuestion && (
            <div className="question-display">
              <h3>Question: {currentQuestion.text}</h3>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <input
              type="number"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Enter your answer"
              disabled={!currentQuestion}
            />
            <button type="submit" disabled={!currentQuestion}>Submit</button>
          </form>
          
          {feedback && <p className="feedback">{feedback}</p>}
          
          <div className="navigation">
            <button onClick={goToPrevRound} disabled={currentRound === 0}>
              Previous Round
            </button>
            <button onClick={goToNextRound} disabled={currentRound === rounds.length - 1}>
              Next Round
            </button>
          </div>
        </div>
      </div>
       <button
        onClick={() => navigate('/')}
        className="fixed top-4 right-4 bg-gray-700 hover:bg-gray-600 text-white py-20 px-4 rounded-lg shadow-md transition-colors z-50 flex items-center gap-2"
      >
        <span>🏠</span>
        <span>Home</span>
      </button>
      <div className='history-container'>
        <div className="history">
        <h2>History</h2>
        <ul>
          {history.map((item, index) => (
            <li key={index} className={item.isCorrect ? 'correct' : 'incorrect'}>
              Round {item.round}: {item.question} = {item.userAnswer} 
              {!item.isCorrect && ` (Correct: ${item.correctAnswer})`}
            </li>
          ))}
        </ul>
      </div>
      </div>
    </div>
  );
};

export default BalloonMath;