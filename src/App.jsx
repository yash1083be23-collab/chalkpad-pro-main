import React, { useState } from 'react';
import ChalkpadRenderer from './components/ChalkpadRenderer';

function App() {
  const [currentView, setCurrentView] = useState('login');

  const handleViewChange = (newView) => {
    console.log("Navigating to view:", newView);
    setCurrentView(newView);
  };

  return (
    <div className="app-container">
      <ChalkpadRenderer 
        pageName={currentView} 
        onViewChange={handleViewChange} 
      />
    </div>
  );
}

export default App;
