import React from 'react';
import { format, formatDistanceToNow } from 'date-fns';

const CapsuleCard = ({ capsule, onEdit, onDelete, showActions = true }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'delivered':
        return '✅';
      case 'failed':
        return '❌';
      default:
        return '📦';
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-600';
      case 'negative':
        return 'text-red-600';
      case 'neutral':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return '😊';
      case 'negative':
        return '😔';
      case 'neutral':
        return '😐';
      default:
        return '📝';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-200 p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
            {capsule.title}
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span className="flex items-center">
              <span className="mr-1">📅</span>
              {format(new Date(capsule.deliveryDate), 'MMM dd, yyyy')}
            </span>
            <span className="flex items-center">
              <span className="mr-1">{getStatusIcon(capsule.status)}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(capsule.status)}`}>
                {capsule.status}
              </span>
            </span>
          </div>
          {capsule.recipient_email && (
            <div className="mt-2 flex items-center text-xs text-gray-500">
              <span className="mr-1">📧</span>
              To: {capsule.recipient_email}
            </div>
          )}
        </div>
        
        {showActions && (
          <div className="flex items-center space-x-2">
            {capsule.status === 'pending' && (
              <button
                onClick={() => onEdit(capsule)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                title="Edit capsule"
              >
                ✏️
              </button>
            )}
            <button
              onClick={() => onDelete(capsule)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
              title="Delete capsule"
            >
              🗑️
            </button>
          </div>
        )}
      </div>

      {/* Content Preview */}
      <div className="mb-4">
        <p className="text-gray-700 line-clamp-3 text-sm">
          {capsule.content}
        </p>
      </div>

      {/* AI Analysis */}
      {capsule.aiAnalysis && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">AI Analysis</h4>
          <div className="flex items-center space-x-4 text-xs">
            <span className={`flex items-center ${getSentimentColor(capsule.aiAnalysis.sentiment)}`}>
              <span className="mr-1">{getSentimentIcon(capsule.aiAnalysis.sentiment)}</span>
              {capsule.aiAnalysis.sentiment}
            </span>
            {capsule.aiAnalysis.keywords && capsule.aiAnalysis.keywords.length > 0 && (
              <span className="flex items-center text-gray-600">
                <span className="mr-1">🔑</span>
                {capsule.aiAnalysis.keywords.slice(0, 3).join(', ')}
                {capsule.aiAnalysis.keywords.length > 3 && '...'}
              </span>
            )}
            {capsule.aiAnalysis.confidence && (
              <span className="text-gray-600">
                Confidence: {(capsule.aiAnalysis.confidence * 100).toFixed(0)}%
              </span>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>
          Created {formatDistanceToNow(new Date(capsule.createdAt), { addSuffix: true })}
        </span>
        
        {capsule.status === 'pending' && (
          <span className="text-orange-600 font-medium">
            {formatDistanceToNow(new Date(capsule.deliveryDate), { addSuffix: true })}
          </span>
        )}
        
        {capsule.status === 'delivered' && capsule.deliveredAt && (
          <span className="text-green-600">
            Delivered {formatDistanceToNow(new Date(capsule.deliveredAt), { addSuffix: true })}
          </span>
        )}
      </div>

      {/* AI Reflection for delivered capsules */}
      {capsule.status === 'delivered' && capsule.aiReflection && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 mb-2 flex items-center">
            <span className="mr-2">✨</span>
            AI Reflection
          </h4>
          <p className="text-sm text-blue-800 italic">
            "{capsule.aiReflection}"
          </p>
        </div>
      )}
    </div>
  );
};

export default CapsuleCard;
