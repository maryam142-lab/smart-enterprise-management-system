import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import API_URL from '../utils/api';
import { Users, Building2, Calendar, DollarSign, LogOut, LayoutDashboard } from 'lucide-react';
import EmployeeList from '../components/EmployeeList';
import EditEmployee from '../components/EditEmployee';
import DepartmentList from '../components/DepartmentList';
import EditDepartment from '../components/EditDepartment';
import AdminTeamView from '../components/AdminTeamView';
import AdminLeaveList from '../components/AdminLeaveList';
import SalaryManagement from '../components/SalaryManagement';

const AdminDashboard = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    pendingLeaves: 0,
    monthlySalary: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/admin/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
        setError('');
      } catch (err) {
        console.error('Failed to fetch stats:', err);
        setError('Failed to load dashboard statistics.');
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
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-blue-600">SEMS Admin</h1>
        </div>
        <nav className="mt-6 flex-1">
          <Link to="/admin" className="flex items-center px-6 py-3 hover:bg-blue-50">
            <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
          </Link>
          <Link to="/admin/employees" className="flex items-center px-6 py-3 hover:bg-blue-50">
            <Users className="w-5 h-5 mr-3" /> Employees
          </Link>
          <Link to="/admin/departments" className="flex items-center px-6 py-3 hover:bg-blue-50">
            <Building2 className="w-5 h-5 mr-3" /> Departments
          </Link>
          <Link to="/admin/teams" className="flex items-center px-6 py-3 hover:bg-blue-50">
            <Users className="w-5 h-5 mr-3" /> Team View
          </Link>
          <Link to="/admin/leaves" className="flex items-center px-6 py-3 hover:bg-blue-50">
            <Calendar className="w-5 h-5 mr-3" /> Leaves
          </Link>
          <Link to="/admin/salary" className="flex items-center px-6 py-3 hover:bg-blue-50">
            <DollarSign className="w-5 h-5 mr-3" /> Salary
          </Link>
        </nav>
        <div className="p-4 border-t">
          <button onClick={handleLogout} className="flex items-center px-6 py-3 w-full text-left hover:bg-red-50 text-red-600 rounded-lg">
            <LogOut className="w-5 h-5 mr-3" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <h2 className="text-2xl font-semibold text-gray-700">Welcome, {user?.name}</h2>
          <div className="bg-white px-4 py-2 rounded-lg shadow-sm border text-sm font-medium">
            Role: <span className="text-blue-600 capitalize">{user?.role}</span>
          </div>
        </header>

        <Routes>
          <Route path="/" element={
            <>
              {error && <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg shadow-sm border border-red-200">{error}</div>}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="Total Employees" 
                  value={loading ? '...' : stats.totalEmployees} 
                  color="bg-blue-600" 
                  icon={<Users className="w-8 h-8 opacity-20" />}
                />
                <StatCard 
                  title="Departments" 
                  value={loading ? '...' : stats.totalDepartments} 
                  color="bg-green-600" 
                  icon={<Building2 className="w-8 h-8 opacity-20" />}
                />
                <StatCard 
                  title="Pending Leaves" 
                  value={loading ? '...' : stats.pendingLeaves} 
                  color="bg-orange-600" 
                  icon={<Calendar className="w-8 h-8 opacity-20" />}
                />
                <StatCard 
                  title="Monthly Payout" 
                  value={loading ? '...' : `$${stats.monthlySalary}`} 
                  color="bg-purple-600" 
                  icon={<DollarSign className="w-8 h-8 opacity-20" />}
                />
              </div>
            </>
          } />
          <Route path="/employees" element={<EmployeeList />} />
          <Route path="/employees/edit/:id" element={<EditEmployee />} />
          <Route path="/departments" element={<DepartmentList />} />
          <Route path="/departments/edit/:id" element={<EditDepartment />} />
          <Route path="/teams" element={<AdminTeamView />} />
          <Route path="/leaves" element={<AdminLeaveList />} />
          <Route path="/salary" element={<SalaryManagement />} />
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

export default AdminDashboard;
