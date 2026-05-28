import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AddChild from './pages/AddChild';
import TotalChildren from './pages/TotalChildren';
import EditStudentAndAttendance from './pages/EditStudentAndAttendance';
import ParentLetters from './pages/ParentLetters';
import Attendance from './pages/Attendance';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/add-child" element={<PrivateRoute><AddChild /></PrivateRoute>} />
      <Route path="/total-children" element={<PrivateRoute><TotalChildren /></PrivateRoute>} />
      <Route path="/edit-student/:id" element={<PrivateRoute><EditStudentAndAttendance /></PrivateRoute>} />
      <Route path="/attendance" element={<PrivateRoute><Attendance /></PrivateRoute>} />
      <Route path="/parent-letters" element={<PrivateRoute><ParentLetters /></PrivateRoute>} />
    </Routes>
  );
}
