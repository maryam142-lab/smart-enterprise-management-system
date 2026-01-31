import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../utils/api';
import { User, Mail, Building, ShieldCheck } from 'lucide-react';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/employee/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
      setFormData({ name: res.data.name, email: res.data.email });
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/employee/profile`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEditing(false);
      await fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="max-w-2xl mx-auto p-8 text-center bg-white rounded-xl shadow-lg">Loading Profile...</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg border border-gray-100">
      {error && <div className="mb-6 p-3 bg-red-100 text-red-700 rounded text-center">{error}</div>}
      <div className="flex items-center space-x-6 mb-8 border-b pb-8">
        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
          <User size={48} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-800">{profile.name}</h2>
          <p className="text-blue-600 font-medium capitalize">{profile.role}</p>
        </div>
      </div>

      <form onSubmit={handleUpdate} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 flex items-center">
              <User size={16} className="mr-2" /> Full Name
            </label>
            <input
              type="text"
              disabled={!isEditing}
              className={`w-full p-3 rounded-lg border ${isEditing ? 'border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50'} text-gray-800 transition-all`}
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 flex items-center">
              <Mail size={16} className="mr-2" /> Email Address
            </label>
            <input
              type="email"
              disabled={!isEditing}
              className={`w-full p-3 rounded-lg border ${isEditing ? 'border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50'} text-gray-800 transition-all`}
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 flex items-center">
              <Building size={16} className="mr-2" /> Department
            </label>
            <div className="p-3 bg-gray-50 rounded-lg border text-gray-500 font-medium">
              {profile.department?.name || 'Not Assigned'}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 flex items-center">
              <ShieldCheck size={16} className="mr-2" /> Employee ID
            </label>
            <div className="p-3 bg-gray-50 rounded-lg border text-gray-500 font-mono text-xs">
              {profile._id}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t flex justify-end space-x-4">
          {isEditing ? (
            <>
              <button 
                type="button" 
                disabled={submitting}
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 text-gray-600 font-medium hover:text-gray-800 disabled:text-gray-400"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={submitting}
                className={`px-8 py-2 bg-blue-600 text-white rounded-lg font-bold shadow-md transition-all ${submitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          ) : (
            <button 
              type="button" 
              onClick={() => setIsEditing(true)}
              className="px-8 py-2 bg-gray-800 text-white rounded-lg font-bold hover:bg-gray-900 shadow-md transition-all"
            >
              Edit Profile
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default Profile;
