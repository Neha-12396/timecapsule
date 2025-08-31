import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { capsuleAPI } from '../utils/api';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    delivered: 0,
    failed: 0
  });
  const [recentCapsules, setRecentCapsules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const response = await capsuleAPI.getAllCapsules();
      const capsules = response.data.data || [];

      // Calculate stats
      const statsData = {
        total: capsules.length,
        pending: capsules.filter(c => c.status === 'pending').length,
        delivered: capsules.filter(c => c.status === 'delivered').length,
        failed: capsules.filter(c => c.status === 'failed').length
      };

      // Get recent capsules (last 5)
      const recent = capsules
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setStats(statsData);
      setRecentCapsules(recent);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <div className={`bg-white rounded-xl p-6 shadow-md border-l-4 ${color} hover:shadow-lg transition-shadow`}>
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <span className="text-2xl">{icon}</span>
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
            <dd className="text-3xl font-bold text-gray-900">{value}</dd>
            {subtitle && (
              <dd className="text-sm text-gray-500 mt-1">{subtitle}</dd>
            )}
          </dl>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white rounded-xl p-6 h-24"></div>
              ))}
            </div>
            <div className="bg-white rounded-xl p-6 h-64"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's your time capsule overview.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Capsules"
            value={stats.total}
            icon="📦"
            color="border-blue-400"
            subtitle="All time capsules"
          />
          <StatCard
            title="Pending Delivery"
            value={stats.pending}
            icon="⏳"
            color="border-yellow-400"
            subtitle="Awaiting delivery"
          />
          <StatCard
            title="Delivered"
            value={stats.delivered}
            icon="✅"
            color="border-green-400"
            subtitle="Successfully delivered"
          />
          <StatCard
            title="Failed"
            value={stats.failed}
            icon="❌"
            color="border-red-400"
            subtitle="Delivery issues"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Create New Capsule */}
          <Link
            to="/compose"
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all transform hover:scale-105"
          >
            <div className="flex items-center">
              <span className="text-3xl mr-4">📝</span>
              <div>
                <h3 className="text-xl font-semibold">Create New Capsule</h3>
                <p className="text-blue-100 mt-1">Write a message to your future self</p>
              </div>
            </div>
          </Link>

          {/* View All Capsules */}
          <Link
            to="/my-capsules"
            className="bg-white border-2 border-gray-200 p-6 rounded-xl shadow-md hover:shadow-lg transition-all hover:border-blue-600"
          >
            <div className="flex items-center">
              <span className="text-3xl mr-4">📋</span>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">View All Capsules</h3>
                <p className="text-gray-600 mt-1">Manage your existing time capsules</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Recent Capsules */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Capsules</h2>
            <Link
              to="/my-capsules"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View all →
            </Link>
          </div>

          {recentCapsules.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-6xl mb-4">📦</span>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No capsules yet</h3>
              <p className="text-gray-600 mb-4">Create your first time capsule to get started!</p>
              <Link
                to="/compose"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Create First Capsule
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentCapsules.map((capsule) => (
                <div
                  key={capsule._id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl">
                      {capsule.status === 'pending' ? '⏳' : 
                       capsule.status === 'delivered' ? '✅' : '❌'}
                    </span>
                    <div>
                      <h4 className="font-medium text-gray-900">{capsule.title}</h4>
                      <p className="text-sm text-gray-600">
                        Delivery: {new Date(capsule.deliveryDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${
                      capsule.status === 'pending' ? 'text-yellow-600' :
                      capsule.status === 'delivered' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {capsule.status}
                    </p>
                    <p className="text-xs text-gray-500">
                      Created {new Date(capsule.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Pro Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Choose Meaningful Dates</h4>
              <p className="text-sm text-gray-600">
                Schedule deliveries for birthdays, anniversaries, or personal milestones for extra impact.
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Be Authentic</h4>
              <p className="text-sm text-gray-600">
                Write from the heart. Your future self will appreciate the genuine emotions and thoughts.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
