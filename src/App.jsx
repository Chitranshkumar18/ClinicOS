import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ClinicProvider } from './context/ClinicContext';
import { SocketProvider } from './context/SocketContext';
import AppRoutes from './routes/AppRoutes';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ClinicProvider>
          <SocketProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#FFFFFF',
                  color: '#343A35',
                  border: '1px solid #E8E7DF',
                  boxShadow: '0 4px 18px rgba(52, 58, 53, 0.08)',
                  fontSize: '13px',
                  borderRadius: '12px',
                  padding: '12px 16px',
                },
                success: {
                  iconTheme: {
                    primary: '#78927C',
                    secondary: '#FFFFFF',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#C87570',
                    secondary: '#FFFFFF',
                  },
                },
              }}
            />
            <AppRoutes />
          </SocketProvider>
        </ClinicProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
