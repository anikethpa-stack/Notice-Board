import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import CreateNotice from './pages/CreateNotice';
import EditNotice from './pages/EditNotice';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import NoticeDetails from './pages/NoticeDetails';
import StudentPortal from './pages/StudentPortal';
import TeacherPortal from './pages/TeacherPortal';

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/student" element={<StudentPortal />} />
          <Route path="/teacher" element={<TeacherPortal />} />
          <Route path="/notices/:id" element={<NoticeDetails />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notices/create"
            element={
              <ProtectedRoute>
                <CreateNotice />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notices/:id/edit"
            element={
              <ProtectedRoute>
                <EditNotice />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
