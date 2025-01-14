// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Main from './features/game/Game';
import Header from './features/game/components/Header';
import Footer from './features/game/components/Footer';
import Home from './features/home/Home';
import Game from './features/game/Game';
import HomeHeader from './features/home/components/HomeHeader';

const App: React.FC = () => {
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };
  return (
    <Router>
      <div
        onContextMenu={handleContextMenu}
      >
        <Routes>
          <Route path="/game/:map_id" element={<>
            <Header />
            <Game />
            <Footer />
          </>} />
          <Route path="/" element={
            <>
              <HomeHeader />
              <Home />
            </>
          } />

        </Routes>
      </div>
    </Router>
  );
};

export default App;