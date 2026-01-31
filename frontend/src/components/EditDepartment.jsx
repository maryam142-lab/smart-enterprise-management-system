import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../utils/api';
import { ArrowLeft, Save } from 'lucide-react';

const EditDepartment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    manager: ''
  });
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const [userRes, deptRes] = await Promise.all([
          axios.get(`${API_URL}/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_URL}/admin/departments/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        const users = Array.isArray(userRes.data) ? userRes.data : [];
        setManagers(users.filter(u => u.role === 'manager' || u.role === 'admin'));
        
        const dept = deptRes.data;
        setFormData({
          name: dept.name || '',
          manager: dept.manager?._id || dept.manager || ''
        });
        setError('');
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Failed to load department data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/admin/departments/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate('/admin/departments');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update department');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6 text-center">Loading department data...</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <button 
        onClick={() => navigate('/admin/departments')}
        className="flex items-center text-gray-600 hover:text-blue-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to List
      </button>

      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <h3 className="text-2xl font-bold mb-6 text-gray-800">Edit Department</h3>
        {error && <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg border border-red-200">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Department Name</label>
            <input 
              type="text" value={formData.name} className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              onChange={(e) => setFormData({...formData, name: e.target.value})} required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Department Manager</label>
            <select 
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={formData.manager}
              onChange={(e) => setFormData({...formData, manager: e.target.value})}
            >
              <option value="">Select Manager</option>
              {managers.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
            </select>
          </div>

          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t">
            <button 
              type="button" 
              onClick={() => navigate('/admin/departments')} 
              className="px-6 py-3 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors" 
              disabled={saving}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={saving}
              className={`flex items-center px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg ${saving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700 hover:shadow-xl'} transition-all`}
            >
              {saving ? 'Saving...' : <><Save className="w-5 h-5 mr-2" /> Update Department</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDepartment;
