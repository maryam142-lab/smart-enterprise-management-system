import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import API_URL from '../utils/api';
import { CheckSquare, Calendar, Clock, User, LogOut, LayoutDashboard } from 'lucide-react';
import MyTasks from '../components/MyTasks';
import Attendance from '../components/Attendance';
import ApplyLeave from '../components/ApplyLeave';
import Profile from '../components/Profile';

const EmployeeDashboard = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    tasksToday: 0,
    completedTasks: 0,
    attendanceStatus: 'Loading...',
    pendingLeaves: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/employee/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
        setError('');
      } catch (err) {
        console.error('Failed to fetch employee stats:', err);
        setError('Failed to load employee statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100 w-full text-gray-800">
      <aside className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-orange-600">SEMS Employee</h1>
        </div>
        <nav className="mt-6 flex-1">
          <Link to="/employee" className="flex items-center px-6 py-3 hover:bg-orange-50">
            <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
          </Link>
          <Link to="/employee/tasks" className="flex items-center px-6 py-3 hover:bg-orange-50">
            <CheckSquare className="w-5 h-5 mr-3" /> My Tasks
          </Link>
          <Link to="/employee/attendance" className="flex items-center px-6 py-3 hover:bg-orange-50">
            <Clock className="w-5 h-5 mr-3" /> Attendance
          </Link>
          <Link to="/employee/leave" className="flex items-center px-6 py-3 hover:bg-orange-50">
            <Calendar className="w-5 h-5 mr-3" /> Apply Leave
          </Link>
          <Link to="/employee/profile" className="flex items-center px-6 py-3 hover:bg-orange-50">
            <User className="w-5 h-5 mr-3" /> My Profile
          </Link>
        </nav>
        <div className="p-4 border-t">
          <button onClick={handleLogout} className="flex items-center px-6 py-3 w-full text-left hover:bg-red-50 text-red-600 rounded-lg">
            <LogOut className="w-5 h-5 mr-3" /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-10 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <h2 className="text-2xl font-semibold">Welcome, {user?.name}</h2>
          <div className="bg-white px-4 py-2 rounded-lg shadow-sm border text-sm font-medium">
            Status: <span className="text-orange-600">{stats.attendanceStatus}</span>
          </div>
        </header>

        <Routes>
          <Route path="/" element={
            <>
              {error && <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg shadow-sm border border-red-200">{error}</div>}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="Tasks Today" 
                  value={loading ? '...' : stats.tasksToday} 
                  color="bg-orange-600" 
                  icon={<CheckSquare className="w-8 h-8 opacity-20" />}
                />
                <StatCard 
                  title="Tasks Finished" 
                  value={loading ? '...' : stats.completedTasks} 
                  color="bg-green-600" 
                  icon={<CheckSquare className="w-8 h-8 opacity-20" />}
                />
                <StatCard 
                  title="Pending Leaves" 
                  value={loading ? '...' : stats.pendingLeaves} 
                  color="bg-blue-600" 
                  icon={<Calendar className="w-8 h-8 opacity-20" />}
                />
                <StatCard 
                  title="Attendance" 
                  value={loading ? '...' : stats.attendanceStatus} 
                  color="bg-purple-600" 
                  icon={<Clock className="w-8 h-8 opacity-20" />}
                />
              </div>
            </>
          } />
          <Route path="/tasks" element={<MyTasks />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/leave" element={<ApplyLeave />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
    </div>
  );
};

const StatCard = ({ title, value, color, icon }) => (
  <div className={`${color} p-6 rounded-xl shadow-lg text-white transition-all hover:scale-105 hover:shadow-xl relative overflow-hidden group`}>
    <div className="relative z-10">
      <h3 className="text-lg font-medium opacity-80">{title}</h3>
      <p className="text-2xl font-bold mt-2 truncate">{value}</p>
    </div>
    <div className="absolute right-4 bottom-4 transition-transform group-hover:scale-125 duration-300">
      {icon}
    </div>
  </div>
);

export default EmployeeDashboard;
