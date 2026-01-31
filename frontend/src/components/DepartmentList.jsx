import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../utils/api';
import { Edit, Trash2 } from 'lucide-react';

const DepartmentList = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/admin/departments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDepartments(res.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load departments.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        setError('');
        const token = localStorage.getItem('token');
        await axios.delete(`${API_URL}/admin/departments/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        await fetchDepartments();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete department');
      }
    }
  };

  if (loading) return <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading departments...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-6">Departments</h3>
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="p-3 border-b">Dept Name</th>
              <th className="p-3 border-b">Manager</th>
              <th className="p-3 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.length > 0 ? (
              departments.map(dept => (
                <tr key={dept._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b font-medium">{dept.name}</td>
                  <td className="p-3 border-b text-gray-600">{dept.manager?.name || 'No Manager'}</td>
                  <td className="p-3 border-b flex space-x-2">
                    <button 
                      onClick={() => navigate(`/admin/departments/edit/${dept._id}`)}
                      className="text-blue-600 hover:text-blue-800 transition-colors" 
                      title="Edit Department"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(dept._id)} 
                      className="text-red-600 hover:text-red-800 transition-colors" 
                      title="Delete Department"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="p-6 text-center text-gray-500">No departments found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DepartmentList;
