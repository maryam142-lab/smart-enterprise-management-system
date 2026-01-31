import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';
import { Plus } from 'lucide-react';

const ProjectManager = () => {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', status: 'pending' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/manager/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(res.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load projects.');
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
      await axios.post(`${API_URL}/manager/projects`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowModal(false);
      setFormData({ name: '', description: '', status: 'pending' });
      await fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading projects...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Projects</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-green-700"
        >
          <Plus className="w-4 h-4 mr-2" /> New Project
        </button>
      </div>
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-center">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.length > 0 ? (
          projects.map(project => (
            <div key={project._id} className="border p-5 rounded-xl bg-gray-50 hover:shadow-md transition">
              <h4 className="font-bold text-lg text-gray-800">{project.name}</h4>
              <p className="text-gray-600 text-sm mt-2">{project.description}</p>
              <div className="mt-4 flex justify-between items-center">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold uppercase ${
                  project.status === 'completed' ? 'bg-green-100 text-green-800' : 
                  project.status === 'in-progress' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {project.status}
                </span>
              </div>
            </div>
          ))
        ) : (
          <p className="col-span-2 text-center text-gray-500 py-8">No projects found.</p>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Create Project</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Name</label>
                <input 
                  type="text" 
                  className="w-full border p-2 rounded text-gray-800"
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea 
                  className="w-full border p-2 rounded text-gray-800"
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                ></textarea>
              </div>
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600" disabled={submitting}>Cancel</button>
                <button 
                  type="submit" 
                  disabled={submitting}
                  className={`px-4 py-2 bg-green-600 text-white rounded font-bold shadow-md transition-all ${submitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-700'}`}
                >
                  {submitting ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectManager;
