import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';

const ManagerLeaveList = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/manager/leaves`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeaves(res.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load leave requests.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError('');
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/manager/leaves/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update leave status');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading leave requests...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-6">Team Leave Requests</h3>
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="p-3 border-b">Employee</th>
              <th className="p-3 border-b">Type</th>
              <th className="p-3 border-b">Dates</th>
              <th className="p-3 border-b">Status</th>
              <th className="p-3 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.length > 0 ? (
              leaves.map(leave => (
                <tr key={leave._id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 border-b font-medium">{leave.employeeId?.name || 'Unknown'}</td>
                  <td className="p-3 border-b text-gray-600">{leave.leaveType}</td>
                  <td className="p-3 border-b text-gray-600">
                    {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                  </td>
                  <td className="p-3 border-b">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold uppercase ${
                      leave.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      leave.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {leave.status}
                    </span>
                  </td>
                  <td className="p-3 border-b">
                    {leave.status === 'pending' && (
                      <div className="flex space-x-3">
                        <button 
                          disabled={updatingId === leave._id}
                          onClick={() => updateStatus(leave._id, 'approved')} 
                          className="text-green-600 hover:text-green-800 font-medium disabled:text-gray-400"
                        >
                          {updatingId === leave._id ? '...' : 'Approve'}
                        </button>
                        <button 
                          disabled={updatingId === leave._id}
                          onClick={() => updateStatus(leave._id, 'rejected')} 
                          className="text-red-600 hover:text-red-800 font-medium disabled:text-gray-400"
                        >
                          {updatingId === leave._id ? '...' : 'Reject'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">No leave requests found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManagerLeaveList;
