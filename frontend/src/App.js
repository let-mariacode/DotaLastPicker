import React, { useState } from 'react';
import './App.css';
import Header from './components/Header';
import Navigation from './components/Navigation';
import LastPick from './pages/LastPick';
import BestExamples from './pages/BestExamples';
import MacroPuzzle from './pages/MacroPuzzle';
import { ROUTES } from './constants/routes';

const ROUTE_COMPONENTS = {
  [ROUTES.LAST_PICK]: LastPick,
  [ROUTES.MACRO_PUZZLE]: MacroPuzzle,
  [ROUTES.BEST_EXAMPLES]: BestExamples
};

function App() {
  const [activeTab, setActiveTab] = useState(ROUTES.LAST_PICK);
  const PageComponent = ROUTE_COMPONENTS[activeTab] ?? LastPick;

  return (
    <div className="App">
      <Header />
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">
        <PageComponent />
      </main>
    </div>
  );
}

export default App;
