import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';

const Attendance = () => {
  const [history, setHistory] = useState([]);
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        await Promise.all([fetchHistory(), fetchTodayStatus()]);
        setError('');
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Failed to load attendance data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchHistory = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`${API_URL}/employee/attendance`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setHistory(res.data);
  };

  const fetchTodayStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/employee/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setToday(res.data.attendanceStatus || 'Not Present');
    } catch (err) {
      console.error('Fetch status error:', err);
      setToday('Not Present');
    }
  };

  const handleClockIn = async () => {
    try {
      setActionLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}/employee/attendance/clock-in`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // The backend returns the attendance record. We need to refresh the status from stats.
      await fetchHistory();
      await fetchTodayStatus();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clock in');
    } finally {
      setActionLoading(false);
    }
  };

  const handleClockOut = async () => {
    try {
      setActionLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/employee/attendance/clock-out`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchHistory();
      await fetchTodayStatus();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clock out');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading attendance...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold">Attendance Tracking</h3>
        <div className="space-x-4">
          <button 
            disabled={today !== 'Not Present' || actionLoading}
            onClick={handleClockIn}
            className={`px-6 py-2 rounded-lg font-bold text-white ${today === 'Not Present' && !actionLoading ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'}`}
          >
            {actionLoading && today === 'Not Present' ? 'Processing...' : 'Clock In'}
          </button>
          <button 
            disabled={today !== 'Clocked In' || actionLoading}
            onClick={handleClockOut}
            className={`px-6 py-2 rounded-lg font-bold text-white ${today === 'Clocked In' && !actionLoading ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-400 cursor-not-allowed'}`}
          >
            {actionLoading && today === 'Clocked In' ? 'Processing...' : 'Clock Out'}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="p-3 border-b">Date</th>
              <th className="p-3 border-b">Clock In</th>
              <th className="p-3 border-b">Clock Out</th>
              <th className="p-3 border-b">Status</th>
            </tr>
          </thead>
          <tbody>
            {history.length > 0 ? (
              history.map(record => (
                <tr key={record._id}>
                  <td className="p-3 border-b">{record.date}</td>
                  <td className="p-3 border-b">{record.clockIn ? new Date(record.clockIn).toLocaleTimeString() : '-'}</td>
                  <td className="p-3 border-b">{record.clockOut ? new Date(record.clockOut).toLocaleTimeString() : '-'}</td>
                  <td className="p-3 border-b capitalize">{record.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">No attendance records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Attendance;
