import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { capsuleAPI } from '../utils/api';
import toast from 'react-hot-toast';
import CapsuleCard from '../components/CapsuleCard';

const MyCapsules = () => {
  const [capsules, setCapsules] = useState([]);
  const [filteredCapsules, setFilteredCapsules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchCapsules();
  }, []);

  useEffect(() => {
    filterAndSortCapsules();
  }, [capsules, filter, sortBy]);

  const fetchCapsules = async () => {
    try {
      setIsLoading(true);
      const response = await capsuleAPI.getAllCapsules();
      setCapsules(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load capsules');
      console.error('Capsules error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortCapsules = () => {
    let filtered = capsules;

    // Apply filter
    if (filter !== 'all') {
      filtered = filtered.filter(capsule => capsule.status === filter);
    }

    // Apply sort
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'delivery-asc':
          return new Date(a.deliveryDate) - new Date(b.deliveryDate);
        case 'delivery-desc':
          return new Date(b.deliveryDate) - new Date(a.deliveryDate);
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    setFilteredCapsules(filtered);
  };

  const handleDeleteCapsule = async (capsule) => {
    if (!window.confirm(`Are you sure you want to delete "${capsule.title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await capsuleAPI.deleteCapsule(capsule._id);
      toast.success('Capsule deleted successfully');
      fetchCapsules(); // Refresh the list
    } catch (error) {
      toast.error('Failed to delete capsule');
      console.error('Delete error:', error);
    }
  };

  const handleEditCapsule = (capsule) => {
    // Navigate to edit page (you can implement this later)
    toast('Edit functionality coming soon!', { icon: '🚧' });
  };

  const getStats = () => {
    return {
      total: capsules.length,
      pending: capsules.filter(c => c.status === 'pending').length,
      delivered: capsules.filter(c => c.status === 'delivered').length,
      failed: capsules.filter(c => c.status === 'failed').length
    };
  };

  const stats = getStats();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white rounded-xl p-4 h-20"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-white rounded-xl p-4 h-12"></div>
              <div className="bg-white rounded-xl p-4 h-12"></div>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-xl p-6 h-32"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Time Capsules</h1>
            <p className="text-gray-600 mt-2">Manage your messages to the future</p>
          </div>
          <Link
            to="/compose"
            className="mt-4 sm:mt-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
          >
            + New Capsule
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 text-center border-l-4 border-blue-400">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center border-l-4 border-yellow-400">
            <div className="text-2xl font-bold text-gray-900">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center border-l-4 border-green-400">
            <div className="text-2xl font-bold text-gray-900">{stats.delivered}</div>
            <div className="text-sm text-gray-600">Delivered</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center border-l-4 border-red-400">
            <div className="text-2xl font-bold text-gray-900">{stats.failed}</div>
            <div className="text-sm text-gray-600">Failed</div>
          </div>
        </div>

        {/* Filters and Sort */}
        <div className="bg-white rounded-xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Filter */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Status
              </label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Capsules</option>
                <option value="pending">Pending</option>
                <option value="delivered">Delivered</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {/* Sort */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort by
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="delivery-asc">Delivery Date (Ascending)</option>
                <option value="delivery-desc">Delivery Date (Descending)</option>
                <option value="title">Title (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Capsules Grid */}
        {filteredCapsules.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <span className="text-6xl mb-4">📦</span>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filter === 'all' ? 'No capsules yet' : `No ${filter} capsules`}
            </h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all'
                ? 'Create your first time capsule to get started!'
                : `You don't have any ${filter} capsules at the moment.`
              }
            </p>
            {filter === 'all' && (
              <Link
                to="/compose"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Create First Capsule
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                Showing {filteredCapsules.length} of {capsules.length} capsules
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCapsules.map((capsule) => (
                <CapsuleCard
                  key={capsule._id}
                  capsule={capsule}
                  onEdit={handleEditCapsule}
                  onDelete={handleDeleteCapsule}
                />
              ))}
            </div>
          </>
        )}

        {/* Empty state for no capsules at all */}
        {capsules.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-8">
              <span className="text-6xl mb-4">✨</span>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Ready to Send a Message to Your Future Self?
              </h3>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Time capsules are a beautiful way to preserve your thoughts, dreams, and memories. 
                Write a message today and receive it back in the future with AI-powered insights.
              </p>
              <Link
                to="/compose"
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
              >
                Create Your First Capsule
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyCapsules;
