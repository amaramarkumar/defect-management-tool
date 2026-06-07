import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, ThemeProvider, Container } from '@mui/material';
import theme from './theme';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Header } from './components/Header';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { IssuesPage } from './pages/IssuesPage';
import { IssueDetailPage } from './pages/IssueDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import { useAuth } from './hooks/useAuth';

function App() {
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    // You can set up any global event listeners or data fetching here
    return () => {
      // Cleanup
    };
  }, []);

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline>
          <div className="flex items-center justify-center h-screen">
            <div className="text-center">
              <h1 className="text-3xl font-bold">Defect Management Platform</h1>
              <p className="mt-4">Loading...</p>
            </div>
          </div>
        </CssBaseline>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <main className="flex flex-col min-h-[calc(100vh-64px)]">
            <Container maxWidth="xl">
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected routes */}
                <Route
                  element={
                    user ? (
                      <>
                        <Routes>
                          <Route path="/" element={<DashboardPage />} />
                          <Route path="/projects" element={<ProjectsPage />} />
                          <Route path="/issues" element={<IssuesPage />} />
                          <Route path="/issues/:id" element={<IssueDetailPage />} />
                          <Route path="/profile" element={<ProfilePage />} />
                          <Route path="/admin" element={<AdminPage />} />
                          {/* Add more routes as needed */}
                          <Route
                            path="*"
                            element={
                              <Navigate to="/" replace>
                                Home
                              </Navigate>
                            }
                          />
                        </Routes>
                      </>
                    ) : (
                      <Navigate to="/login" replace>
                        Login
                      </Navigate>
                    )
                  }
                />
              </Routes>
            </Container>
          </main>
        </div>
      </CssBaseline>
    </ThemeProvider>
  );
}

export default App;