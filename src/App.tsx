// src/App.tsx
import React from 'react';
import Main from './features/game/Game';
import Header from './components/Header';
import Footer from './components/Footer';

const App: React.FC = () => {
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };
  return (
    <div
      onContextMenu={handleContextMenu}

    >
      <Header />
      <Main />
      <Footer />
    </div>
  );
};

export default App;