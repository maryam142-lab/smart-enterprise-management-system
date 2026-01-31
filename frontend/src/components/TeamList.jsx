import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../utils/api';
import { User, CheckCircle, Clock, Search, Mail, Calendar, CheckSquare, Plus, X } from 'lucide-react';

const TeamList = () => {
  const navigate = useNavigate();
  const [team, setTeam] = useState([]);
  const [summary, setSummary] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    designation: ''
  });

  useEffect(() => {
    fetchTeam();
    fetchDepartments();
  }, []);

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/manager/team`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeam(res.data.team || []);
      setSummary(res.data.summary || null);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load team data.');
      setTeam([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await axios.get(`${API_URL}/auth/departments`);
      setDepartments(res.data);
    } catch (err) {
      console.error('Failed to fetch departments', err);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/manager/team`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowModal(false);
      setFormData({ name: '', email: '', password: '', department: '', designation: '' });
      fetchTeam();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add employee');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTeam = (team || []).filter(member => 
    (member.name && member.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (member.email && member.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (member.designation && member.designation.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading team performance...</div>;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Team" value={summary.totalEmployees} icon={<User className="w-5 h-5" />} color="bg-blue-600" />
          <StatCard title="Present Today" value={summary.presentToday} icon={<CheckCircle className="w-5 h-5" />} color="bg-green-600" />
          <StatCard title="Pending Tasks" value={summary.pendingTasks} icon={<CheckSquare className="w-5 h-5" />} color="bg-orange-600" />
          <StatCard title="Pending Leaves" value={summary.pendingLeaves} icon={<Calendar className="w-5 h-5" />} color="bg-red-600" />
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h3 className="text-xl font-bold text-gray-800">Team Performance & Status</h3>
          <div className="flex items-center space-x-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <input 
                type="text" 
                placeholder="Search team..." 
                className="w-full border p-2 pl-9 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-green-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Employee
            </button>
          </div>
        </div>

        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-center text-sm">{error}</div>}
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider">
                <th className="p-4 border-b font-bold">Employee</th>
                <th className="p-4 border-b font-bold">Department</th>
                <th className="p-4 border-b font-bold text-center">Attendance</th>
                <th className="p-4 border-b font-bold">Task Progress</th>
                <th className="p-4 border-b font-bold text-center">Leaves</th>
                <th className="p-4 border-b font-bold">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTeam.length > 0 ? (
                filteredTeam.map(member => (
                  <tr key={member._id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold mr-3">
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-gray-800">{member.name}</div>
                          <div className="text-xs text-gray-500 flex items-center">
                            <Mail className="w-3 h-3 mr-1" /> {member.email}
                          </div>
                          <div className="text-[10px] mt-1 text-blue-600 font-medium bg-blue-50 px-1.5 py-0.5 rounded w-fit">
                            {member.designation || 'Staff Member'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {member.department?.name || 'N/A'}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col items-center">
                        {member.attendance ? (
                          <>
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase mb-1 ${
                              member.attendance.clockOut ? 'bg-gray-200 text-gray-700' : 'bg-green-100 text-green-700'
                            }`}>
                              {member.attendance.clockOut ? 'Clocked Out' : 'Present'}
                            </span>
                            <div className="text-[10px] text-gray-500 flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {new Date(member.attendance.clockIn).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              {member.attendance.clockOut && ` - ${new Date(member.attendance.clockOut).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`}
                            </div>
                          </>
                        ) : (
                          <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-red-100 text-red-700">
                            Absent
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 w-48">
                      <div className="flex flex-col">
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="font-medium text-gray-600">{(member.taskStats?.completionRate || 0)}% Done</span>
                          <span className="text-gray-400">{(member.taskStats?.completed || 0)}/{(member.taskStats?.total || 0)} Tasks</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full transition-all duration-500 ${
                              (member.taskStats?.completionRate || 0) > 80 ? 'bg-green-500' : 
                              (member.taskStats?.completionRate || 0) > 40 ? 'bg-blue-500' : 'bg-orange-500'
                            }`}
                            style={{ width: `${(member.taskStats?.completionRate || 0)}%` }}
                          ></div>
                        </div>
                        {(member.taskStats?.pending || 0) > 0 && (
                          <span className="text-[10px] mt-1 text-orange-600 font-medium">
                            {member.taskStats.pending} tasks pending
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      {member.pendingLeavesCount > 0 ? (
                        <div className="flex flex-col items-center">
                          <span className="bg-red-500 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center mb-1">
                            {member.pendingLeavesCount}
                          </span>
                          <span className="text-[10px] text-red-600 font-bold uppercase">Pending</span>
                        </div>
                      ) : (
                        <span className="text-gray-300 text-[10px]">None</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => navigate('/manager/tasks')}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Tasks"
                        >
                          <CheckSquare className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => navigate('/manager/leaves')}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Manage Leaves"
                        >
                          <Calendar className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-400">
                    <div className="flex flex-col items-center">
                      <Search className="w-12 h-12 mb-3 opacity-20" />
                      <p>No team members found matching your search.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 bg-green-600 text-white flex justify-between items-center">
              <h3 className="text-xl font-bold">Add New Employee to Team</h3>
              <button onClick={() => setShowModal(false)} className="hover:rotate-90 transition-transform">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAddEmployee} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input 
                  type="email" 
                  required
                  className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Initial Password</label>
                <input 
                  type="password" 
                  required
                  className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select 
                  required
                  className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept._id} value={dept._id}>{dept.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                <input 
                  type="text" 
                  required
                  className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="e.g. Senior Developer"
                  value={formData.designation}
                  onChange={(e) => setFormData({...formData, designation: e.target.value})}
                />
              </div>
              <div className="pt-4 flex space-x-3">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 border rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submitting}
                  className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold disabled:bg-green-300"
                >
                  {submitting ? 'Creating...' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center">
    <div className={`${color} p-3 rounded-lg text-white mr-4 shadow-md`}>
      {icon}
    </div>
    <div>
      <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

export default TeamList;
