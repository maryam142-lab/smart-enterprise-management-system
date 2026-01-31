import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';

const AddEmployee = ({ onEmployeeAdded, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'employee',
    department: '',
    manager: '',
    designation: '',
    salary: ''
  });
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const [deptRes, userRes] = await Promise.all([
          axios.get(`${API_URL}/admin/departments`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_URL}/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setDepartments(Array.isArray(deptRes.data) ? deptRes.data : []);
        const users = Array.isArray(userRes.data) ? userRes.data : [];
        setManagers(users.filter(u => u.role === 'manager' || u.role === 'admin'));
        setError('');
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Failed to load required data. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/admin/users`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onEmployeeAdded();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add employee');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-6 text-center">Loading form data...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border">
      <h3 className="text-xl font-bold mb-4">Add New Employee</h3>
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <input 
          type="text" placeholder="Name" className="border p-2 rounded text-gray-800"
          onChange={(e) => setFormData({...formData, name: e.target.value})} required
        />
        <input 
          type="email" placeholder="Email" className="border p-2 rounded text-gray-800"
          onChange={(e) => setFormData({...formData, email: e.target.value})} required
        />
        <input 
          type="password" placeholder="Password" className="border p-2 rounded text-gray-800"
          onChange={(e) => setFormData({...formData, password: e.target.value})} required
        />
        <input 
          type="text" placeholder="Designation" className="border p-2 rounded text-gray-800"
          onChange={(e) => setFormData({...formData, designation: e.target.value})}
        />
        <select 
          className="border p-2 rounded text-gray-800"
          onChange={(e) => setFormData({...formData, role: e.target.value})}
        >
          <option value="employee">Employee</option>
          <option value="manager">Manager</option>
          <option value="admin">Admin</option>
        </select>
        <select 
          className="border p-2 rounded text-gray-800"
          onChange={(e) => setFormData({...formData, department: e.target.value})}
          required
        >
          <option value="">Select Department</option>
          {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
        <select 
          className="border p-2 rounded text-gray-800"
          onChange={(e) => setFormData({...formData, manager: e.target.value})}
        >
          <option value="">Select Manager</option>
          {managers.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
        <input 
          type="number" placeholder="Salary" className="border p-2 rounded text-gray-800"
          onChange={(e) => setFormData({...formData, salary: e.target.value})}
        />
        <div className="col-span-2 flex justify-end space-x-3 mt-4">
          <button type="button" onClick={onCancel} className="px-4 py-2 text-gray-600" disabled={submitting}>Cancel</button>
          <button 
            type="submit" 
            disabled={submitting}
            className={`px-4 py-2 bg-blue-600 text-white rounded ${submitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}
          >
            {submitting ? 'Adding...' : 'Add Employee'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEmployee;
