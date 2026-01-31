import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/employee/tasks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(res.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError('');
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/employee/tasks/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading tasks...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-6">My Tasks</h3>
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="p-3 border-b">Task</th>
              <th className="p-3 border-b">Project</th>
              <th className="p-3 border-b">Priority</th>
              <th className="p-3 border-b">Status</th>
              <th className="p-3 border-b">Action</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length > 0 ? (
              tasks.map(task => (
                <tr key={task._id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 border-b font-medium">{task.title}</td>
                  <td className="p-3 border-b text-gray-600">{task.project?.name || 'N/A'}</td>
                  <td className="p-3 border-b">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      task.priority === 'High' ? 'bg-red-100 text-red-800' : 
                      task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {task.priority || 'Medium'}
                    </span>
                  </td>
                  <td className="p-3 border-b">
                    <span className={`capitalize px-2 py-1 rounded text-xs font-bold ${
                      task.status === 'done' ? 'bg-green-100 text-green-700' : 
                      task.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {task.status}
                    </span>
                  </td>
                  <td className="p-3 border-b">
                    <div className="flex space-x-2">
                      {task.status === 'pending' && (
                        <button 
                          disabled={updatingId === task._id}
                          onClick={() => updateStatus(task._id, 'in-progress')}
                          className="text-blue-600 hover:text-blue-800 font-bold disabled:text-gray-400"
                        >
                          {updatingId === task._id ? '...' : 'Start'}
                        </button>
                      )}
                      {task.status !== 'done' && (
                        <button 
                          disabled={updatingId === task._id}
                          onClick={() => updateStatus(task._id, 'done')}
                          className="text-green-600 hover:text-green-800 font-bold disabled:text-gray-400"
                        >
                          {updatingId === task._id ? 'Updating...' : 'Done'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">No tasks found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyTasks;
