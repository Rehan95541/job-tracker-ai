import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, color, emoji }) => (
  <div className={`bg-white rounded-xl shadow p-6 
    border-l-4 ${color}`}>
    <div className="flex justify-between items-center">
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
      </div>
      <span className="text-4xl">{emoji}</span>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, recentRes] = await Promise.all([
        API.get('/dashboard/stats'),
        API.get('/dashboard/recent')
      ]);
      setStats(statsRes.data);
      setRecent(recentRes.data);
    } catch (err) {
      toast.error('Failed to load dashboard data!');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Applied: 'bg-blue-100 text-blue-700',
      Interview: 'bg-yellow-100 text-yellow-700',
      Offer: 'bg-green-100 text-green-700',
      Rejected: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) return (
    <div className="min-h-screen flex items-center 
      justify-center">
      <p className="text-gray-500 text-lg">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            👋 Welcome back, {user?.fullName}!
          </h1>
          <p className="text-gray-500 mt-1">
            Here's your job search overview
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Total Applied"
            value={stats?.totalApplications || 0}
            color="border-blue-500"
            emoji="📋"
          />
          <StatCard
            title="Interviews"
            value={stats?.totalInterviews || 0}
            color="border-yellow-500"
            emoji="🤝"
          />
          <StatCard
            title="Offers"
            value={stats?.totalOffers || 0}
            color="border-green-500"
            emoji="🎉"
          />
          <StatCard
            title="Rejected"
            value={stats?.totalRejected || 0}
            color="border-red-500"
            emoji="❌"
          />
        </div>

        {/* Response Rate + Top Company */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          
          {/* Response Rate */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">
              📈 Response Rate
            </h2>
            <div className="flex items-center gap-4">
              <div className="text-5xl font-bold text-blue-600">
                {stats?.responseRate || 0}%
              </div>
              <div className="flex-1 bg-gray-200 rounded-full h-4">
                <div
                  className="bg-blue-500 h-4 rounded-full transition-all"
                  style={{ width: `${stats?.responseRate || 0}%` }}
                />
              </div>
            </div>
            <p className="text-sm text-gray-400 mt-2">
              Based on interviews + offers received
            </p>
          </div>

          {/* Top Company */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">
              🏢 Most Applied Company
            </h2>
            <p className="text-4xl font-bold text-purple-600">
              {stats?.mostAppliedCompany || 'N/A'}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              You've applied here the most!
            </p>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            🕐 Recent Applications
          </h2>
          {recent.length === 0 ? (
            <p className="text-gray-400 text-center py-4">
              No applications yet. Start applying!
            </p>
          ) : (
            <div className="space-y-3">
              {recent.map((app) => (
                <div key={app.id}
                  className="flex justify-between items-center 
                  p-3 bg-gray-50 rounded-lg hover:bg-gray-100 
                  transition">
                  <div>
                    <p className="font-semibold text-gray-800">
                      {app.companyName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {app.jobTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-3 py-1 rounded-full 
                      font-medium ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(app.appliedDate)
                        .toLocaleDateString('en-PK')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;