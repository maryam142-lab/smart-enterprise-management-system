import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';
import { Users, Search } from 'lucide-react';

const AdminTeamView = () => {
  const [managers, setManagers] = useState([]);
  const [selectedManager, setSelectedManager] = useState('');
  const [team, setTeam] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const users = Array.isArray(res.data) ? res.data : [];
        setAllEmployees(users);
        
        // Filter managers and admins who could be managers
        const mgs = users.filter(u => u.role === 'manager' || u.role === 'admin');
        setManagers(mgs);
        
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedManager) {
      const filteredTeam = allEmployees.filter(emp => 
        emp.manager?._id === selectedManager || emp.manager === selectedManager
      );
      setTeam(filteredTeam);
    } else {
      setTeam([]);
    }
  }, [selectedManager, allEmployees]);

  if (loading) return <div className="p-6 text-center">Loading team structure...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Team Explorer</h3>
            <p className="text-gray-500 text-sm">Select a manager to view their reporting team</p>
          </div>
          
          <div className="relative min-w-[300px]">
            <select 
              value={selectedManager}
              onChange={(e) => setSelectedManager(e.target.value)}
              className="w-full border p-3 pl-10 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 transition-all"
            >
              <option value="">Select a Manager</option>
              {managers.map(m => (
                <option key={m._id} value={m._id}>{m.name} ({m.role})</option>
              ))}
            </select>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>
        </div>
      </div>

      {selectedManager ? (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
          <div className="flex items-center mb-6">
            <Users className="w-6 h-6 text-blue-600 mr-2" />
            <h4 className="text-lg font-bold">
              Team Members ({team.length})
            </h4>
          </div>

          {team.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {team.map(member => (
                <div key={member._id} className="group border border-gray-100 p-5 rounded-xl hover:border-blue-200 hover:shadow-lg transition-all bg-gradient-to-br from-white to-gray-50">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h5 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors">{member.name}</h5>
                      <p className="text-gray-500 text-xs">{member.email}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      member.role === 'manager' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {member.role}
                    </span>
                  </div>
                  
                  <div className="space-y-2 pt-4 border-t border-gray-100">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Department:</span>
                      <span className="font-medium">{member.department?.name || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Designation:</span>
                      <span className="font-medium">{member.designation || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-xl">
              <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500">This manager has no direct reports.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-100 p-12 rounded-xl text-center">
          <Users className="w-16 h-16 text-blue-200 mx-auto mb-4" />
          <h4 className="text-xl font-bold text-blue-800 mb-2">Ready to Explore?</h4>
          <p className="text-blue-600 max-w-md mx-auto">
            Choose a manager from the dropdown above to visualize the organizational hierarchy and team assignments.
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminTeamView;
