
import { Routes, Route, Navigate } from 'react-router-dom';

import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MyReports from './pages/MyReports';
import ReportIncident from './pages/ReportIncident';
import ManageIncidents from './pages/ManageIncidents';
import Hotspots from './pages/Hotspots';
import SafetyTips from './pages/SafetyTips';
import CampusAtlas from './pages/CampusAtlas';


import './App.css';

function App() {
  const { user } = useAuth();

  return (
      <Routes>
        <Route
            path="/login"
            element={<Login />}
        />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route
                path="/dashboard"
                element={<Dashboard />}
            />

            <Route
                element={<ProtectedRoute allowedRoles={['student']} />}
            >
              <Route
                  path="/report"
                  element={<ReportIncident />}
              />

              <Route
                  path="/reports"
                  element={<MyReports />}
              />
            </Route>

            <Route
                element={<ProtectedRoute allowedRoles={['security']} />}
            >
              <Route
                  path="/manage-incidents"
                  element={<ManageIncidents />}
              />
            </Route>

            <Route path="/atlas" element={<CampusAtlas />} />
            <Route path="/hotspots" element={<Hotspots />} />
            <Route path="/tips" element={<SafetyTips />} />
          </Route>
        </Route>

        <Route
            path="*"
            element={
              <Navigate
                  to={user ? '/dashboard' : '/login'}
                  replace
              />
            }
        />

      </Routes>
  );
}

export default App;
