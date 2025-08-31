import React, { useState, useEffect } from 'react';

const AIAnalysisBox = ({ content, isLoading, analysis }) => {
  const [localAnalysis, setLocalAnalysis] = useState(analysis);

  useEffect(() => {
    if (analysis) {
      setLocalAnalysis(analysis);
    }
  }, [analysis]);

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'negative':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'neutral':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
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

  const getConfidenceLevel = (confidence) => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.5) return 'Medium';
    return 'Low';
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-gray-200 rounded-xl p-6 animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-6 bg-gray-200 rounded w-32"></div>
          <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
        </div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!content.trim()) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center">
        <div className="text-4xl mb-3">🤖</div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">AI Analysis</h3>
        <p className="text-gray-600 text-sm">
          Write something to see AI insights about your message
        </p>
      </div>
    );
  }

  if (!localAnalysis) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
        <div className="text-4xl mb-3">🔍</div>
        <h3 className="text-lg font-semibold text-yellow-700 mb-2">Ready to Analyze</h3>
        <p className="text-yellow-600 text-sm">
          Click "Analyze" to get AI insights about your message
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-gray-200 rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <span className="mr-2">🤖</span>
          AI Analysis
        </h3>
        <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${getSentimentColor(localAnalysis.sentiment)}`}>
          <span className="mr-1">{getSentimentIcon(localAnalysis.sentiment)}</span>
          {localAnalysis.sentiment?.charAt(0).toUpperCase() + localAnalysis.sentiment?.slice(1)}
        </div>
      </div>

      {/* Confidence */}
      {localAnalysis.confidence && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
            <span>Confidence:</span>
            <span className={`font-medium ${getConfidenceColor(localAnalysis.confidence)}`}>
              {getConfidenceLevel(localAnalysis.confidence)} ({(localAnalysis.confidence * 100).toFixed(0)}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${localAnalysis.confidence * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Keywords */}
      {localAnalysis.keywords && localAnalysis.keywords.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <span className="mr-1">🔑</span>
            Key Topics
          </h4>
          <div className="flex flex-wrap gap-2">
            {localAnalysis.keywords.slice(0, 8).map((keyword, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-white border border-gray-200 rounded-full text-xs text-gray-700 shadow-sm"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Themes */}
      {localAnalysis.themes && localAnalysis.themes.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <span className="mr-1">🎯</span>
            Main Themes
          </h4>
          <div className="flex flex-wrap gap-2">
            {localAnalysis.themes.slice(0, 5).map((theme, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-white border border-purple-200 rounded-full text-xs text-purple-700 shadow-sm"
              >
                {theme}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Insights */}
      <div className="bg-white rounded-lg p-3 border border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
          <span className="mr-1">💡</span>
          Quick Insights
        </h4>
        <p className="text-sm text-gray-600">
          {localAnalysis.sentiment === 'positive' && 
            "Your message radiates positivity! This optimistic tone will be wonderful to revisit in the future."}
          {localAnalysis.sentiment === 'negative' && 
            "This message expresses some challenges. It will be valuable to see how these situations evolve over time."}
          {localAnalysis.sentiment === 'neutral' && 
            "Your thoughtful reflection captures a moment in time perfectly. These balanced perspectives age beautifully."}
        </p>
      </div>

      {/* Disclaimer */}
      <div className="mt-4 text-xs text-gray-500 text-center">
        <p>AI analysis provides insights based on your text. Results may vary.</p>
      </div>
    </div>
  );
};

export default AIAnalysisBox;
