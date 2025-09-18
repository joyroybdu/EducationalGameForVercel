import React from 'react'
import PhysicsHero from './PhysicsHero'
import Navbar from '../shared/Navbar'
import Footer from '../shared/Footer'

const Physics = () => {
  return (
 <>
 <div className="page-container">
      <Navbar />
      <div className="content-wrap">
        <PhysicsHero />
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

export default Physics