
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { RegistrationProvider, useRegistrations } from './context/RegistrationContext';
import { RegistrationForm } from './components/RegistrationForm';
import { AdminPanel } from './components/AdminPanel';
import { AdminLogin } from './components/AdminLogin';
import { Layout } from './components/Layout';

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdminAuthenticated } = useRegistrations();
  return isAdminAuthenticated ? <>{children}</> : <AdminLogin />;
};

const App: React.FC = () => {
  return (
    <RegistrationProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<RegistrationForm />} />
            <Route 
              path="/admin" 
              element={
                <AdminRoute>
                  <AdminPanel />
                </AdminRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </RegistrationProvider>
  );
};

export default App;
