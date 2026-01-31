import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';

const SalaryManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [newSalary, setNewSalary] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmployees(res.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load employee data.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSalary = async (id) => {
    if (!newSalary || isNaN(newSalary)) {
      alert('Please enter a valid salary');
      return;
    }
    try {
      setUpdating(true);
      setError('');
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/admin/salary/${id}`, { salary: Number(newSalary) }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEditingId(null);
      await fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update salary');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading salaries...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-6">Salary Management</h3>
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="p-3 border-b">Employee</th>
              <th className="p-3 border-b">Designation</th>
              <th className="p-3 border-b">Current Salary</th>
              <th className="p-3 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp._id} className="hover:bg-gray-50">
                <td className="p-3 border-b">{emp.name}</td>
                <td className="p-3 border-b">{emp.designation || 'N/A'}</td>
                <td className="p-3 border-b">
                  {editingId === emp._id ? (
                    <input
                      type="number"
                      value={newSalary}
                      onChange={(e) => setNewSalary(e.target.value)}
                      className="border p-1 rounded w-24 text-gray-800"
                    />
                  ) : (
                    `$${emp.salary || 0}`
                  )}
                </td>
                <td className="p-3 border-b">
                  {editingId === emp._id ? (
                    <div className="space-x-2 flex items-center">
                      <button 
                        onClick={() => handleUpdateSalary(emp._id)} 
                        disabled={updating}
                        className="text-green-600 hover:font-bold disabled:text-gray-400"
                      >
                        {updating ? 'Saving...' : 'Save'}
                      </button>
                      <button 
                        onClick={() => setEditingId(null)} 
                        disabled={updating}
                        className="text-gray-600 disabled:text-gray-300"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => { setEditingId(emp._id); setNewSalary(emp.salary || ''); }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Update Salary
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalaryManagement;
