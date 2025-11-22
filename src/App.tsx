import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Home from './pages/public/Home';
import BookDetails from './pages/public/BookDetails';
import SearchResults from './pages/public/SearchResults';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBooks from './pages/admin/AdminBooks';
import AdminCategories from './pages/admin/AdminCategories';
import AdminUsers from './pages/admin/AdminUsers';
import AdminLogs from './pages/admin/AdminLogs';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminLoans from './pages/admin/AdminLoans';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Header />
          <main className="flex-grow">
            <Routes>

              {/* Rotas públicas */}
              <Route path="/" element={<Home />} />
              <Route path="/livro/:id" element={<BookDetails />} />
              <Route path="/buscar" element={<SearchResults />} />

              {/* Login administrativo */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Rotas administrativas protegidas */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/livros"
                element={
                  <ProtectedRoute>
                    <AdminBooks />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/categorias"
                element={
                  <ProtectedRoute>
                    <AdminCategories />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/usuarios"
                element={
                  <ProtectedRoute>
                    <AdminUsers />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/logs"
                element={
                  <ProtectedRoute>
                    <AdminLogs />
                  </ProtectedRoute>
                }
              />

              {/* ✅ Rota de Empréstimos (nova) */}
              <Route
                path="/admin/emprestimos"
                element={
                  <ProtectedRoute>
                    <AdminLoans />
                  </ProtectedRoute>
                }
              />

            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
