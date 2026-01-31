import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';
import { Plus } from 'lucide-react';

const TaskAssigner = () => {
  const [tasks, setTasks] = useState([]);
  const [team, setTeam] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', assignedTo: '', project: '', dueDate: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        await Promise.all([fetchTasks(), fetchTeam(), fetchProjects()]);
        setError('');
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Failed to load task data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchTasks = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`${API_URL}/manager/tasks`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setTasks(res.data);
  };

  const fetchTeam = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`${API_URL}/manager/team?all=true`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setTeam(res.data.team || []);
  };

  const fetchProjects = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`${API_URL}/manager/projects`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setProjects(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/manager/tasks`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowModal(false);
      setFormData({ title: '', assignedTo: '', project: '', dueDate: '' });
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({ title: '', assignedTo: '', project: '', dueDate: '' });
    setError('');
  };

  if (loading) return <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading tasks...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Assigned Tasks</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" /> Assign Task
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="p-3 border-b">Task</th>
              <th className="p-3 border-b">Assigned To</th>
              <th className="p-3 border-b">Project</th>
              <th className="p-3 border-b">Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length > 0 ? (
              tasks.map(task => (
                <tr key={task._id}>
                  <td className="p-3 border-b">{task.title}</td>
                  <td className="p-3 border-b">{task.assignedTo?.name || 'Unknown'}</td>
                  <td className="p-3 border-b">{task.project?.name || 'N/A'}</td>
                  <td className="p-3 border-b capitalize">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      task.status === 'done' ? 'bg-green-100 text-green-700' :
                      task.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {task.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">No tasks assigned yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-xl w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4">Assign New Task</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Title</label>
                <input 
                  type="text" 
                  value={formData.title}
                  className="w-full border p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Assign To</label>
                <select 
                  className="w-full border p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.assignedTo}
                  onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}
                  required
                >
                  <option value="">Select Employee</option>
                  {team.length > 0 ? (
                    team.map(emp => <option key={emp._id} value={emp._id}>{emp.name}</option>)
                  ) : (
                    <option disabled>No employees available</option>
                  )}
                </select>
                {team.length === 0 && <p className="text-xs text-red-500 mt-1">No employees found to assign tasks.</p>}
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Project (Optional)</label>
                <select 
                  className="w-full border p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.project}
                  onChange={(e) => setFormData({...formData, project: e.target.value})}
                >
                  <option value="">Select Project</option>
                  {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium mb-1">Due Date</label>
                <input 
                  type="date" 
                  value={formData.dueDate}
                  className="w-full border p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
                  onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded" disabled={submitting}>Cancel</button>
                <button 
                  type="submit" 
                  disabled={submitting || team.length === 0}
                  className={`px-6 py-2 bg-blue-600 text-white rounded font-bold shadow-md transition-all ${submitting || team.length === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}
                >
                  {submitting ? 'Assigning...' : 'Assign Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskAssigner;
