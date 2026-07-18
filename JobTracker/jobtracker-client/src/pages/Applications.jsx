import { useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';
import KanbanBoard from '../components/KanbanBoard';
import CoverLetterModal from '../components/CoverLetterModal';

const STATUS_COLORS = {
  Applied: 'bg-blue-100 text-blue-700',
  Interview: 'bg-yellow-100 text-yellow-700',
  Offer: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [searchText, setSearchText] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [selectedApp, setSelectedApp] = useState(null);

  const [formData, setFormData] = useState({
    companyName: '',
    jobTitle: '',
    appliedDate: '',
    jobDescriptionText: '',
    notes: '',
  });

  useEffect(() => { fetchApplications(); }, []);

  const fetchApplications = async () => {
    try {
      const res = await API.get('/jobapplications');
      setApplications(res.data);
    } catch (err) {
      toast.error('Failed to load!');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/jobapplications', formData);
      toast.success('Application added!');
      setShowForm(false);
      setFormData({
        companyName: '',
        jobTitle: '',
        appliedDate: '',
        jobDescriptionText: '',
        notes: '',
      });
      fetchApplications();
    } catch (err) {
      toast.error('Failed to add!');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await API.delete(`/jobapplications/${id}`);
      toast.success('Deleted!');
      fetchApplications();
    } catch (err) {
      toast.error('Failed to delete!');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await API.put(`/jobapplications/${id}`, { status: newStatus });
      toast.success('Status updated!');
      fetchApplications();
    } catch (err) {
      toast.error('Failed to update!');
    }
  };

  const filtered = applications.filter((app) => {
    const matchStatus = filterStatus
      ? app.status === filterStatus : true;
    const matchSearch = searchText
      ? app.companyName.toLowerCase()
          .includes(searchText.toLowerCase()) ||
        app.jobTitle.toLowerCase()
          .includes(searchText.toLowerCase())
      : true;
    return matchStatus && matchSearch;
  });

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500 text-lg">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              📋 My Applications
            </h1>
            <p className="text-gray-500 mt-1">
              {applications.length} total applications
            </p>
          </div>
          <div className="flex gap-2">
            {/* View Toggle */}
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-lg font-medium 
                text-sm transition ${viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600'}`}>
              ☰ List
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-4 py-2 rounded-lg font-medium 
                text-sm transition ${viewMode === 'kanban'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600'}`}>
              ⊞ Kanban
            </button>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 text-white px-5 py-2 
                rounded-lg hover:bg-blue-700 transition 
                font-medium">
              {showForm ? '✕ Cancel' : '+ Add'}
            </button>
          </div>
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">
              ➕ New Application
            </h2>
            <form onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium 
                  text-gray-600 mb-1">Company Name *</label>
                <input type="text" name="companyName"
                  value={formData.companyName}
                  onChange={handleChange} required
                  placeholder="e.g. Tkxel"
                  className="w-full border border-gray-300 
                    rounded-lg px-4 py-2 focus:outline-none 
                    focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium 
                  text-gray-600 mb-1">Job Title *</label>
                <input type="text" name="jobTitle"
                  value={formData.jobTitle}
                  onChange={handleChange} required
                  placeholder="e.g. .NET Developer"
                  className="w-full border border-gray-300 
                    rounded-lg px-4 py-2 focus:outline-none 
                    focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium 
                  text-gray-600 mb-1">Applied Date *</label>
                <input type="date" name="appliedDate"
                  value={formData.appliedDate}
                  onChange={handleChange} required
                  className="w-full border border-gray-300 
                    rounded-lg px-4 py-2 focus:outline-none 
                    focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium 
                  text-gray-600 mb-1">Notes</label>
                <input type="text" name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="e.g. Applied via LinkedIn"
                  className="w-full border border-gray-300 
                    rounded-lg px-4 py-2 focus:outline-none 
                    focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium 
                  text-gray-600 mb-1">Job Description</label>
                <textarea name="jobDescriptionText"
                  value={formData.jobDescriptionText}
                  onChange={handleChange} rows={3}
                  placeholder="Paste job description here..."
                  className="w-full border border-gray-300 
                    rounded-lg px-4 py-2 focus:outline-none 
                    focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="md:col-span-2">
                <button type="submit" disabled={submitting}
                  className="bg-blue-600 text-white px-6 py-2 
                    rounded-lg hover:bg-blue-700 transition 
                    disabled:opacity-50 font-medium">
                  {submitting ? 'Saving...' : '💾 Save'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search + Filter */}
        <div className="flex gap-3 mb-4">
          <input type="text"
            placeholder="🔍 Search company or job..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="border border-gray-300 rounded-lg 
              px-4 py-2 focus:outline-none focus:ring-2 
              focus:ring-blue-500 flex-1" />
          <select value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-gray-300 rounded-lg 
              px-4 py-2 focus:outline-none">
            <option value="">All Status</option>
            {STATUSES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* KANBAN OR LIST */}
        {viewMode === 'kanban' ? (
          <KanbanBoard
            applications={filtered}
            onRefresh={fetchApplications}
          />
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-12 
            text-center">
            <p className="text-gray-400 text-lg">
              No applications found!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((app) => (
              <div key={app.id}
                className="bg-white rounded-xl shadow p-5 
                  flex flex-wrap justify-between items-center 
                  gap-3 hover:shadow-md transition">
                <div className="flex-1 min-w-48">
                  <h3 className="font-bold text-gray-800 text-lg">
                    {app.companyName}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {app.jobTitle}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    Applied: {new Date(app.appliedDate)
                      .toLocaleDateString('en-PK')}
                  </p>
                  {app.notes && (
                    <p className="text-gray-400 text-xs">
                      📝 {app.notes}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <select value={app.status}
                    onChange={(e) =>
                      handleStatusChange(app.id, e.target.value)}
                    className={`text-sm px-3 py-1 rounded-full 
                      font-medium border-0 cursor-pointer
                      ${STATUS_COLORS[app.status]}`}>
                    {STATUSES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button onClick={() => setSelectedApp(app)}
                    className="text-purple-400 hover:text-purple-600 
                      transition text-sm font-medium">
                    🤖 AI Letter
                  </button>
                  <button onClick={() => handleDelete(app.id)}
                    className="text-red-400 hover:text-red-600 
                      transition text-sm font-medium">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {selectedApp && (
          <CoverLetterModal
            application={selectedApp}
            onClose={() => setSelectedApp(null)}
          />
        )}
      </div>
    </div>
  );
};

export default Applications;