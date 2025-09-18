import React from 'react'
import Navbar from '../shared/Navbar'
import Footer from '../shared/Footer'
import ChemistryHero from './ChemistryHero'

const Chemistry = () => {
  return (
  <>
  <div className="page-container">
      <Navbar />
      <div className="content-wrap">
        <ChemistryHero />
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

export default Chemistry