import React, { useState, useEffect } from 'react';
import { capsuleAPI } from '../utils/api';
import toast from 'react-hot-toast';
import CapsuleCard from '../components/CapsuleCard';

const DeliveredCapsules = () => {
  const [capsules, setCapsules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCapsule, setSelectedCapsule] = useState(null);

  useEffect(() => {
    fetchDeliveredCapsules();
  }, []);

  const fetchDeliveredCapsules = async () => {
    try {
      setIsLoading(true);
      const response = await capsuleAPI.getAllCapsules();
      const deliveredCapsules = (response.data.data || []).filter(
        capsule => capsule.status === 'delivered'
      );
      setCapsules(deliveredCapsules);
    } catch (error) {
      toast.error('Failed to load delivered capsules');
      console.error('Delivered capsules error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = (capsule) => {
    setSelectedCapsule(capsule);
  };

  const handleCloseDetails = () => {
    setSelectedCapsule(null);
  };

  const handleDeleteCapsule = async (capsule) => {
    if (!window.confirm(`Are you sure you want to delete "${capsule.title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await capsuleAPI.deleteCapsule(capsule._id);
      toast.success('Capsule deleted successfully');
      fetchDeliveredCapsules(); // Refresh the list
      if (selectedCapsule && selectedCapsule._id === capsule._id) {
        setSelectedCapsule(null);
      }
    } catch (error) {
      toast.error('Failed to delete capsule');
      console.error('Delete error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Delivered Capsules</h1>
          <p className="text-gray-600 mt-2">
            Messages from your past self, delivered with AI reflections
          </p>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                {capsules.length} Delivered Messages
              </h2>
              <p className="text-gray-600 mt-1">
                Each capsule contains your original message and AI-generated reflections
              </p>
            </div>
            <div className="text-4xl">🎁</div>
          </div>
        </div>

        {/* Capsules Grid */}
        {capsules.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <span className="text-6xl mb-4">📨</span>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No delivered capsules yet
            </h3>
            <p className="text-gray-600 mb-6">
              Your time capsules will appear here once they've been delivered. 
              Check back when your scheduled delivery dates arrive!
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-md mx-auto">
              <h4 className="font-medium text-yellow-800 mb-2">💡 Tip</h4>
              <p className="text-yellow-700 text-sm">
                Capsules are delivered via email on their scheduled date. 
                Make sure to check your email inbox for your messages!
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capsules.map((capsule) => (
              <CapsuleCard
                key={capsule._id}
                capsule={capsule}
                onDelete={handleDeleteCapsule}
                showActions={false}
              />
            ))}
          </div>
        )}

        {/* Detailed View Modal */}
        {selectedCapsule && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedCapsule.title}
                  </h2>
                  <button
                    onClick={handleCloseDetails}
                    className="text-gray-400 hover:text-gray-600 text-2xl"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Delivery Info */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-2">Delivery Information</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Created:</span>
                        <p className="font-medium">
                          {new Date(selectedCapsule.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Delivered:</span>
                        <p className="font-medium">
                          {new Date(selectedCapsule.deliveredAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Scheduled For:</span>
                        <p className="font-medium">
                          {new Date(selectedCapsule.deliveryDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Status:</span>
                        <p className="font-medium text-green-600">Delivered</p>
                      </div>
                    </div>
                  </div>

                  {/* Original Message */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Original Message</h3>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {selectedCapsule.content}
                      </p>
                    </div>
                  </div>

                  {/* AI Analysis */}
                  {selectedCapsule.aiAnalysis && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">AI Analysis</h3>
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <span className="text-sm text-gray-600">Sentiment:</span>
                            <p className="font-medium capitalize">
                              {selectedCapsule.aiAnalysis.sentiment}
                            </p>
                          </div>
                          <div>
                            <span className="text-sm text-gray-600">Confidence:</span>
                            <p className="font-medium">
                              {(selectedCapsule.aiAnalysis.confidence * 100).toFixed(0)}%
                            </p>
                          </div>
                        </div>
                        {selectedCapsule.aiAnalysis.keywords && (
                          <div className="mb-4">
                            <span className="text-sm text-gray-600 block mb-2">Keywords:</span>
                            <div className="flex flex-wrap gap-2">
                              {selectedCapsule.aiAnalysis.keywords.map((keyword, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-1 bg-white rounded-full text-xs text-purple-700 border border-purple-300"
                                >
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {selectedCapsule.aiAnalysis.themes && (
                          <div>
                            <span className="text-sm text-gray-600 block mb-2">Themes:</span>
                            <div className="flex flex-wrap gap-2">
                              {selectedCapsule.aiAnalysis.themes.map((theme, index) => (
                                <span
                                  key={index}
                                  className="px-3 py-1 bg-white rounded-full text-xs text-purple-700 border border-purple-300"
                                >
                                  {theme}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* AI Reflection */}
                  {selectedCapsule.aiReflection && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <span className="mr-2">✨</span>
                        AI Reflection
                      </h3>
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-gray-700 italic">
                          "{selectedCapsule.aiReflection}"
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-4 mt-6 pt-6 border-t border-gray-200">
                  <button
                    onClick={handleCloseDetails}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => handleDeleteCapsule(selectedCapsule)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Delete Capsule
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveredCapsules;
