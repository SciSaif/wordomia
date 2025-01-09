// src/App.tsx
import React from 'react';
import Main from './features/game/Game';
import Header from './components/Header';

const App: React.FC = () => {
  return (
    <div>
      <Header />
      <Main />
    </div>
  );
};

export default App;