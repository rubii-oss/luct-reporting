// client/src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import './App.css';
import Register from './Register';

// ========== LOGOUT BUTTON ==========
const LogoutButton = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    alert('You have been logged out.');
    navigate('/login');
  };
  return (
    <button onClick={handleLogout} className="logout-btn">
      Logout
    </button>
  );
};

// ========== MODULE VIEWS ==========

// REPORTS VIEW (for Lecturer, PRL, PL, Student)
const ReportsView = ({ title }) => {
  const [reports, setReports] = useState([]);
  useEffect(() => {
    fetch('http://localhost:5000/api/reports')
      .then(r => r.json())
      .then(setReports);
  }, []);

  // Excel export ONLY for PRL
  const userRole = localStorage.getItem('userRole');
  const exportExcel = () => {
    const ws = require('xlsx').utils.json_to_sheet(reports);
    const wb = require('xlsx').utils.book_new();
    require('xlsx').utils.book_append_sheet(wb, ws, "Reports");
    require('file-saver').saveAs(require('xlsx').write(wb, { bookType: 'xlsx', type: 'blob' }), 'lecture_reports.xlsx');
  };

  return (
    <div className="main-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>{title}</h2>
        {userRole === 'PRL' && (
          <button className="btn" onClick={exportExcel}>Export Excel</button>
        )}
      </div>
      <table>
        <thead><tr><th>Course</th><th>Lecturer</th><th>Date</th><th>Students (Present/Reg)</th></tr></thead>
        <tbody>
          {reports.map(r => (
            <tr key={r.id}>
              <td>{r.course_name} ({r.course_code})</td>
              <td>{r.lecturer_name}</td>
              <td>{r.date_of_lecture}</td>
              <td>{r.actual_students_present}/{r.total_registered_students}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// MONITORING VIEW – Shows analytics
const MonitoringView = () => {
  const [data, setData] = useState([]);
  useEffect(() => {
    fetch('http://localhost:5000/api/monitoring')
      .then(r => r.json())
      .then(setData);
  }, []);

  return (
    <div className="main-content">
      <h2>Monitoring Dashboard</h2>
      <p>Track attendance trends and reporting compliance.</p>
      <table>
        <thead><tr><th>Course</th><th>Avg Attendance</th><th>Total Reports</th></tr></thead>
        <tbody>
          {data.map((item, i) => (
            <tr key={i}>
              <td>{item.course_name}</td>
              <td>{parseFloat(item.avg_attendance).toFixed(1)}</td>
              <td>{item.total_reports}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// RATING VIEW
const RatingView = () => {
  const [ratings, setRatings] = useState([]);
  useEffect(() => {
    fetch('http://localhost:5000/api/ratings')
      .then(r => r.json())
      .then(setRatings);
  }, []);

  return (
    <div className="main-content">
      <h2>Lecture Ratings</h2>
      <table>
        <thead><tr><th>Course</th><th>Lecturer</th><th>Avg Rating</th><th>Feedback</th></tr></thead>
        <tbody>
          {ratings.map((r, i) => (
            <tr key={i}>
              <td>{r.course_name}</td>
              <td>{r.lecturer_name}</td>
              <td>⭐ {r.avg_rating}</td>
              <td>{r.latest_comment}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// REPORT FORM (Lecturer only)
const ReportForm = () => {
  const [data, setData] = useState({
    faculty_name: '', class_name: '', week_of_reporting: '', date_of_lecture: '',
    course_name: '', course_code: '', lecturer_name: localStorage.getItem('userName') || '',
    actual_students_present: '', total_registered_students: '', venue: '',
    scheduled_time: '', topic_taught: '', learning_outcomes: '', lecturer_recommendations: ''
  });

  const navigate = useNavigate();
  const handleChange = (e) => setData({ ...data, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      alert('✅ Report submitted successfully!');
      navigate('/lecturer/reports');
    } else {
      alert('❌ Submission failed');
    }
  };

  return (
    <div className="main-content">
      <h2>Lecturer Reporting Form</h2>
      <form onSubmit={handleSubmit}>
        {Object.keys(data).map(key => (
          <div className="form-group" key={key}>
            <label>{key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</label>
            <input name={key} value={data[key]} onChange={handleChange} required disabled={key === 'lecturer_name'} />
          </div>
        ))}
        <button type="submit" className="btn">Submit Report</button>
      </form>
    </div>
  );
};

// ========== DASHBOARD LAYOUT ==========
const DashboardLayout = ({ role, children }) => {
  const navigate = useNavigate();
  const modules = {
    Student: [
      { name: 'Monitoring', path: '/student/monitoring' },
      { name: 'Rating', path: '/student/rating' }
    ],
    Lecturer: [
      { name: 'Classes', path: '/lecturer/reports' },
      { name: 'Reports', path: '/lecturer/report-form' },
      { name: 'Monitoring', path: '/lecturer/monitoring' },
      { name: 'Rating', path: '/lecturer/rating' }
    ],
    PRL: [
      { name: 'Courses', path: '/prl/reports' },
      { name: 'Reports', path: '/prl/reports' },
      { name: 'Monitoring', path: '/prl/monitoring' },
      { name: 'Rating', path: '/prl/rating' },
      { name: 'Classes', path: '/prl/reports' }
    ],
    PL: [
      { name: 'Courses', path: '/pl/reports' },
      { name: 'Reports', path: '/pl/reports' },
      { name: 'Monitoring', path: '/pl/monitoring' },
      { name: 'Classes', path: '/pl/reports' },
      { name: 'Lectures', path: '/pl/reports' },
      { name: 'Rating', path: '/pl/rating' }
    ]
  }[role] || [];

  return (
    <div style={{ display: 'flex' }}>
      <div className="sidebar">
        <h3>{role} Dashboard</h3>
        {modules.map((mod, i) => (
          <a key={i} href="#" onClick={(e) => { e.preventDefault(); navigate(mod.path); }}>
            {mod.name}
          </a>
        ))}
      </div>
      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Welcome, {localStorage.getItem('userName')}!</h2>
          <LogoutButton />
        </div>
        {children}
      </div>
    </div>
  );
};

// ========== PROTECTED ROUTE ==========
const ProtectedRoute = ({ children }) => {
  const role = localStorage.getItem('userRole');
  const location = useLocation();
  if (!role) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
};

// ========== LOGIN & REGISTER ==========
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem('userRole', data.role);
      localStorage.setItem('userName', data.name);
      navigate(`/${data.role.toLowerCase()}`);
    } else {
      alert('Invalid credentials');
    }
  };

  return (
    <div style={{ padding: '60px', maxWidth: '400px', margin: '0 auto' }}>
      <h2>LUCT Faculty Login</h2>
      <form onSubmit={handleLogin}>
        <input className="form-control" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required /><br/>
        <input type="password" className="form-control" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required /><br/>
        <button type="submit" className="btn">Sign In</button>
        <p>New student? <a href="/register">Register here</a></p>
      </form>
    </div>
  );
};

// ========== MAIN APP ==========
function App() {
  return (
    <Router>
      <div className="app">
        <div className="navbar">LUCT Faculty Reporting System</div>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* Student */}
          <Route path="/student" element={<ProtectedRoute><DashboardLayout role="Student"><p>Select a module to begin.</p></DashboardLayout></ProtectedRoute>} />
          <Route path="/student/monitoring" element={<ProtectedRoute><DashboardLayout role="Student"><MonitoringView /></DashboardLayout></ProtectedRoute>} />
          <Route path="/student/rating" element={<ProtectedRoute><DashboardLayout role="Student"><RatingView /></DashboardLayout></ProtectedRoute>} />

          {/* Lecturer */}
          <Route path="/lecturer" element={<ProtectedRoute><DashboardLayout role="Lecturer"><p>Use the sidebar to manage your reports.</p></DashboardLayout></ProtectedRoute>} />
          <Route path="/lecturer/report-form" element={<ProtectedRoute><DashboardLayout role="Lecturer"><ReportForm /></DashboardLayout></ProtectedRoute>} />
          <Route path="/lecturer/reports" element={<ProtectedRoute><DashboardLayout role="Lecturer"><ReportsView title="Lecturer Reports" /></DashboardLayout></ProtectedRoute>} />
          <Route path="/lecturer/monitoring" element={<ProtectedRoute><DashboardLayout role="Lecturer"><MonitoringView /></DashboardLayout></ProtectedRoute>} />
          <Route path="/lecturer/rating" element={<ProtectedRoute><DashboardLayout role="Lecturer"><RatingView /></DashboardLayout></ProtectedRoute>} />

          {/* PRL */}
          <Route path="/prl" element={<ProtectedRoute><DashboardLayout role="PRL"><p>Manage courses and provide feedback.</p></DashboardLayout></ProtectedRoute>} />
          <Route path="/prl/reports" element={<ProtectedRoute><DashboardLayout role="PRL"><ReportsView title="PRL Reports & Feedback" /></DashboardLayout></ProtectedRoute>} />
          <Route path="/prl/monitoring" element={<ProtectedRoute><DashboardLayout role="PRL"><MonitoringView /></DashboardLayout></ProtectedRoute>} />
          <Route path="/prl/rating" element={<ProtectedRoute><DashboardLayout role="PRL"><RatingView /></DashboardLayout></ProtectedRoute>} />

          {/* PL */}
          <Route path="/pl" element={<ProtectedRoute><DashboardLayout role="PL"><p>Oversee program delivery.</p></DashboardLayout></ProtectedRoute>} />
          <Route path="/pl/reports" element={<ProtectedRoute><DashboardLayout role="PL"><ReportsView title="Program Leader Reports" /></DashboardLayout></ProtectedRoute>} />
          <Route path="/pl/monitoring" element={<ProtectedRoute><DashboardLayout role="PL"><MonitoringView /></DashboardLayout></ProtectedRoute>} />
          <Route path="/pl/rating" element={<ProtectedRoute><DashboardLayout role="PL"><RatingView /></DashboardLayout></ProtectedRoute>} />

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <div className="footer">&copy; {new Date().getFullYear()} LUCT Faculty Reporting System</div>
      </div>
    </Router>
  );
}

export default App;