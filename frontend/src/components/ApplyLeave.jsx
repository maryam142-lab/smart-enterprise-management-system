import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';

const ApplyLeave = () => {
  const [leaves, setLeaves] = useState([]);
  const [formData, setFormData] = useState({ leaveType: 'Sick Leave', startDate: '', endDate: '', reason: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/employee/leaves`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeaves(res.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load leave history.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/employee/leaves`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData({ leaveType: 'Sick Leave', startDate: '', endDate: '', reason: '' });
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to apply for leave');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-6 text-center bg-white rounded-lg shadow-md">Loading leave information...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white p-6 rounded-lg shadow-md h-fit">
        <h3 className="text-xl font-bold mb-6">Apply for Leave</h3>
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Leave Type</label>
            <select 
              className="w-full border p-2 rounded text-gray-800"
              value={formData.leaveType}
              onChange={(e) => setFormData({...formData, leaveType: e.target.value})}
            >
              <option>Sick Leave</option>
              <option>Casual Leave</option>
              <option>Annual Leave</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">From</label>
              <input 
                type="date" 
                className="w-full border p-2 rounded text-gray-800"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">To</label>
              <input 
                type="date" 
                className="w-full border p-2 rounded text-gray-800"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Reason</label>
            <textarea 
              className="w-full border p-2 rounded text-gray-800"
              rows="3"
              value={formData.reason}
              onChange={(e) => setFormData({...formData, reason: e.target.value})}
              required
            ></textarea>
          </div>
          <button 
            type="submit" 
            disabled={submitting}
            className={`w-full bg-blue-600 text-white py-2 rounded-lg font-bold shadow-md transition-all ${submitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}
          >
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-6">My Leave History</h3>
        <div className="space-y-4">
          {leaves.length > 0 ? (
            leaves.map(leave => (
              <div key={leave._id} className="border-b pb-4 last:border-0">
                <div className="flex justify-between items-center">
                  <span className="font-bold">{leave.leaveType}</span>
                  <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${
                    leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                    leave.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {leave.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {new Date(leave.startDate).toLocaleDateString()} to {new Date(leave.endDate).toLocaleDateString()}
                </p>
                {leave.reason && <p className="text-xs text-gray-500 mt-1 italic">Reason: {leave.reason}</p>}
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-4">No leave applications found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyLeave;
