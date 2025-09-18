import React from 'react'
import Navbar from '../shared/Navbar';
import MathHero from './MathHero';
import { Outlet } from 'react-router-dom';
import Footer from '../shared/Footer';


const Math = () => {
  return (
    <>
      <div className="page-container">
      <Navbar />
      <div className="content-wrap">
        <MathHero />
      </div>
      <Footer />
      <style>{`
        .page-container {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        .content-wrap {
          flex: 1;
        }
      `}</style>
    </div>
     
    </>
   
  )
}

export default Math