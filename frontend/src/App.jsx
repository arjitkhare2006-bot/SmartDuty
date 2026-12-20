import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import Employees from './pages/admin/Employees';
import Duties from './pages/admin/Duties';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeSchedule from './pages/employee/EmployeeSchedule';
import Profile from './pages/Profile';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading SmartDuty…</span></div>;
  return <Navigate to={user ? (user.role === 'admin' ? '/admin' : '/employee') : '/login'} replace />;
}

function App() {
  return <Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/admin" element={<ProtectedRoute role="admin"><AppLayout /></ProtectedRoute>}>
      <Route index element={<AdminDashboard />} />
      <Route path="employees" element={<Employees />} />
      <Route path="duties" element={<Duties />} />
    </Route>
    <Route path="/employee" element={<ProtectedRoute role="employee"><AppLayout /></ProtectedRoute>}>
      <Route index element={<EmployeeDashboard />} />
      <Route path="schedule" element={<EmployeeSchedule />} />
    </Route>
    <Route path="/profile" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
      <Route index element={<Profile />} />
    </Route>
    <Route path="*" element={<HomeRedirect />} />
  </Routes>;
}

export default App;
