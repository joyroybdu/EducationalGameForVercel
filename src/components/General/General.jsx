import React from 'react'
import Navbar from '../shared/Navbar'
import GeneralHero from './GeneralHero'
import Footer from '../shared/Footer'

const General = () => {
  return (
<>
<div className="page-container">
      <Navbar />
      <div className="content-wrap">
        <GeneralHero />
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

export default General