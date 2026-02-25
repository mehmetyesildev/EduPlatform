import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './contexts/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';

// Eğitmen: Kurs listesi ve stüdyo yönetimi
import TeacherHome from './pages/TeacherHome'; 
import CourseManagement from './pages/CourseManagement';

// Öğrenci: Kütüphane ve market süreçleri
import StudentHome from './pages/StudentHome'; 
import Marketplace from './pages/Marketplace'; 
import WatchCourse from './pages/WatchCourse';

// Güvenlik Duvarı: Token yoksa direkt login'e paketler
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return null; 
  return user ? children : <Navigate to="/login" replace />;
};

// Ziyaretçi Kontrolü: Zaten giriş yapmış adamı tekrar login ekranına sokmaz
const PublicRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return null;
  return !user ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Dışarıya açık rotalar (Sadece giriş yapmayanlar görebilir) */}
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

        {/* İçerisi (Sadece token'ı olanlar girebilir, Layout ile üst menü sabit kalır) */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          
          {/* Ana Dağıtım Merkezi: Kullanıcıyı rolüne göre teacher veya student sayfasına fırlatır */}
          <Route index element={<Dashboard />} /> 
          
          {/* ORTAK ALAN: Öğretmen/Öğrenci fark etmeksizin herkes profilini buradan yönetir */}
          <Route path="profile" element={<Profile />} /> 
          
          {/* EĞİTMEN ROTALARI */}
          <Route path="teacher" element={<TeacherHome />} />
          <Route path="teacher/course/:courseId" element={<CourseManagement />} />

          {/* ÖĞRENCİ ROTALARI */}
          <Route path="student" element={<StudentHome />} />
          <Route path="student/marketplace" element={<Marketplace />} />
          <Route path="student/course/:courseId" element={<WatchCourse />} />
          
        </Route>
      </Routes>
    </Router>
  );
}

export default App;