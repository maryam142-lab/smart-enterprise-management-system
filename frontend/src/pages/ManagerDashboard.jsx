import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import API_URL from '../utils/api';
import { Users, Briefcase, CheckSquare, Calendar, LogOut, LayoutDashboard } from 'lucide-react';
import TeamList from '../components/TeamList';
import ProjectManager from '../components/ProjectManager';
import TaskAssigner from '../components/TaskAssigner';
import ManagerLeaveList from '../components/ManagerLeaveList';

const ManagerDashboard = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    teamMembers: 0,
    activeProjects: 0,
    pendingTasks: 0,
    leaveRequests: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/manager/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
        setError('');
      } catch (err) {
        console.error('Failed to fetch manager stats:', err);
        setError('Failed to load manager statistics.');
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
          <h1 className="text-xl font-bold text-green-600">SEMS Manager</h1>
        </div>
        <nav className="mt-6 flex-1">
          <Link to="/manager" className="flex items-center px-6 py-3 hover:bg-green-50">
            <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
          </Link>
          <Link to="/manager/team" className="flex items-center px-6 py-3 hover:bg-green-50">
            <Users className="w-5 h-5 mr-3" /> My Team
          </Link>
          <Link to="/manager/projects" className="flex items-center px-6 py-3 hover:bg-green-50">
            <Briefcase className="w-5 h-5 mr-3" /> Projects
          </Link>
          <Link to="/manager/tasks" className="flex items-center px-6 py-3 hover:bg-green-50">
            <CheckSquare className="w-5 h-5 mr-3" /> Assign Tasks
          </Link>
          <Link to="/manager/leaves" className="flex items-center px-6 py-3 hover:bg-green-50">
            <Calendar className="w-5 h-5 mr-3" /> Leave Requests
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
            Role: <span className="text-green-600 capitalize">{user?.role}</span>
          </div>
        </header>

        <Routes>
          <Route path="/" element={
            <>
              {error && <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg shadow-sm border border-red-200">{error}</div>}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="Team Members" 
                  value={loading ? '...' : stats.teamMembers} 
                  color="bg-green-600" 
                  icon={<Users className="w-8 h-8 opacity-20" />}
                />
                <StatCard 
                  title="Active Projects" 
                  value={loading ? '...' : stats.activeProjects} 
                  color="bg-blue-600" 
                  icon={<Briefcase className="w-8 h-8 opacity-20" />}
                />
                <StatCard 
                  title="Pending Tasks" 
                  value={loading ? '...' : stats.pendingTasks} 
                  color="bg-orange-600" 
                  icon={<CheckSquare className="w-8 h-8 opacity-20" />}
                />
                <StatCard 
                  title="Leave Requests" 
                  value={loading ? '...' : stats.leaveRequests} 
                  color="bg-red-600" 
                  icon={<Calendar className="w-8 h-8 opacity-20" />}
                />
              </div>
            </>
          } />
          <Route path="/team" element={<TeamList />} />
          <Route path="/projects" element={<ProjectManager />} />
          <Route path="/tasks" element={<TaskAssigner />} />
          <Route path="/leaves" element={<ManagerLeaveList />} />
        </Routes>
      </main>
    </div>
  );
};

const StatCard = ({ title, value, color, icon }) => (
  <div className={`${color} p-6 rounded-xl shadow-lg text-white transition-all hover:scale-105 hover:shadow-xl relative overflow-hidden group`}>
    <div className="relative z-10">
      <h3 className="text-lg font-medium opacity-80">{title}</h3>
      <p className="text-4xl font-bold mt-2">{value}</p>
    </div>
    <div className="absolute right-4 bottom-4 transition-transform group-hover:scale-125 duration-300">
      {icon}
    </div>
  </div>
);

export default ManagerDashboard;
