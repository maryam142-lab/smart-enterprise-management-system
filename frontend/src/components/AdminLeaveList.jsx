import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';
import { Inbox } from 'lucide-react';

const AdminLeaveList = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/admin/leaves`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeaves(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch leave requests. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/admin/leaves/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeaves(currentLeaves =>
        currentLeaves.map(leave =>
          leave._id === id ? { ...leave, status } : leave
        )
      );
    } catch (err) {
      console.error(err);
      setError('Failed to update leave status. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingLeavesCount = leaves.filter(l => l.status === 'pending').length;

  if (loading) {
    return <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading leave requests...</div>;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">Leave Requests</h3>
        {!loading && pendingLeavesCount > 0 && (
          <span className="bg-yellow-100 text-yellow-800 text-xs font-bold uppercase px-2.5 py-1 rounded-full">
            {pendingLeavesCount} Pending
          </span>
        )}
      </div>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <div className="overflow-x-auto">
        {leaves.length === 0 ? (
          <div className="text-center py-12 text-gray-500 border-2 border-dashed rounded-lg">
            <Inbox className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-lg font-medium text-gray-800">No leave requests found</h3>
            <p className="mt-1 text-sm text-gray-500">There are currently no leave requests to review.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leaves.map(leave => (
                <tr key={leave._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{leave.employeeId?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{leave.leaveType}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      leave.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      leave.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {leave.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      {leave.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => updateStatus(leave._id, 'approved')} 
                            disabled={updatingId !== null}
                            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 text-xs transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            {updatingId === leave._id ? '...' : 'Approve'}
                          </button>
                          <button 
                            onClick={() => updateStatus(leave._id, 'rejected')} 
                            disabled={updatingId !== null}
                            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-xs transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            {updatingId === leave._id ? '...' : 'Reject'}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminLeaveList;
