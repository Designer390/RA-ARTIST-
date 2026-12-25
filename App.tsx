import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { AdminDashboard } from './admin/AdminDashboard';

export default function App() {
  const useHash = import.meta.env.VITE_USE_HASH_ROUTER === 'true';
  const Router = useHash ? HashRouter : BrowserRouter;
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
