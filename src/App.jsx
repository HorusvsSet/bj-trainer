import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import Layout from './components/Layout';
import CategoryPage from './pages/CategoryPage';
import ReferencePage from './pages/ReferencePage';
import SettingsPage from './pages/SettingsPage';
import './App.css';

function App() {
  return (
    <GameProvider>
      <BrowserRouter basename="/bj-trainer">
        <Layout>
          <Routes>
            <Route path="/" element={<CategoryPage category="general" />} />
            <Route path="/hard" element={<CategoryPage category="hard" />} />
            <Route path="/soft" element={<CategoryPage category="soft" />} />
            <Route path="/splits" element={<CategoryPage category="splits" />} />
            <Route path="/surrender" element={<CategoryPage category="surrender" />} />
            <Route path="/reference" element={<ReferencePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </GameProvider>
  );
}

export default App;