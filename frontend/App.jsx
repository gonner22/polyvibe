import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import Workspace from './components/Workspace';

/**
 * Main App component with routing
 * Manages navigation between landing page and workspace
 */
function AppContent() {
  const navigate = useNavigate();
  const [currentSession, setCurrentSession] = useState(null);
  const [recentSessions, setRecentSessions] = useState([]);

  /**
   * Handle starting a new session from landing page
   */
  const handleStartSession = (prompt) => {
    const sessionId = `session-${Date.now()}`;
    const newSession = {
      id: sessionId,
      prompt: prompt,
      title: prompt.substring(0, 50) + (prompt.length > 50 ? '...' : ''),
      description: 'New coding session',
      createdAt: new Date().toISOString(),
      lastUpdated: 'Just now'
    };

    setCurrentSession(newSession);
    
    // Add to recent sessions
    setRecentSessions(prev => [
      newSession,
      ...prev.filter(s => s.id !== sessionId).slice(0, 4) // Keep only 5 recent sessions
    ]);

    // Navigate to workspace
    navigate('/workspace');
  };

  /**
   * Handle loading an existing session
   */
  const handleLoadSession = (sessionId) => {
    const session = recentSessions.find(s => s.id === sessionId);
    if (session) {
      setCurrentSession(session);
      navigate('/workspace');
    }
  };

  /**
   * Handle navigation back to landing page
   */
  const handleBackToLanding = () => {
    setCurrentSession(null);
    navigate('/');
  };

  return (
    <div className="app">
      <Routes>
        <Route 
          path="/" 
          element={
            <LandingPage
              onStartSession={handleStartSession}
              recentSessions={recentSessions}
              onLoadSession={handleLoadSession}
              onNavigate={handleBackToLanding}
            />
          } 
        />
        <Route 
          path="/workspace" 
          element={
            currentSession ? (
              <Workspace
                onBackToLanding={handleBackToLanding}
                initialPrompt={currentSession.prompt}
              />
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />
        <Route 
          path="/workspace/:sessionId" 
          element={
            <Workspace
              onBackToLanding={handleBackToLanding}
              initialPrompt={currentSession?.prompt}
            />
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

/**
 * Main App component with BrowserRouter
 */
function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
