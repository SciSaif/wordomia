import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import Header from './features/game/components/Header';
import Footer from './features/game/components/Footer';
import Home from './features/home/Home';
import Game from './features/game/Game';
import HomeHeader from './features/home/components/HomeHeader';

const hslColors = [
  '0 100% 50%',
  '120 100% 50%',
  '182 100% 50%',
  '247 100% 50%',
  '310 100% 50%',
];

const App: React.FC = () => {

  useEffect(() => {
    const randomColor = hslColors[Math.floor(Math.random() * hslColors.length)];

    document.documentElement.style.setProperty('--accent', randomColor);
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <Router>
      <div onContextMenu={handleContextMenu}>
        <Routes>
          <Route
            path="/game/:map_id"
            element={
              <>
                <Header />
                <Game />
                <Footer />
              </>
            }
          />
          <Route
            path="/"
            element={
              <>
                <HomeHeader />
                <Home />
              </>
            }
          />
        </Routes>
      </div>
    </Router>
  );
};

export default App;