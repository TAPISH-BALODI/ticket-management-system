import React from "react";

import { Provider } from "react-redux";
import { store } from "./helpers/store";


import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

// Modern Components
import Layout from "./Components/Modern/Layout";
import Dashboard from "./Components/Modern/Dashboard";
const KanbanBoard = React.lazy(() => import("./Components/Modern/KanbanBoard"));
const SprintManagement = React.lazy(() => import("./Components/Modern/SprintManagement"));
const AgentsView = React.lazy(() => import("./Components/Modern/AgentsView"));

// Legacy Component (if needed)
const Home = React.lazy(() => import("./Components/Home/Index"));

function ModernApp() {
  const [currentView, setCurrentView] = React.useState('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'kanban':
        return <KanbanBoard />;
      case 'sprints':
        return <SprintManagement />;
      case 'agents':
        return <AgentsView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView}>
      {renderView()}
    </Layout>
  );
}

function App() {

  return (
    <>
      <Provider store={store}>
        <Router>
          <React.Suspense fallback={<p role="status">Loading workspace…</p>}><Routes>
            <Route path="/" element={<ModernApp />} />
            <Route path="/legacy" element={<Home />} />
          </Routes></React.Suspense>
        </Router>
      </Provider>
    </>
  );
}

export default App;
