import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { capsuleAPI } from '../utils/api';
import toast from 'react-hot-toast';
import AIAnalysisBox from '../components/AIAnalysisBox';

const ComposeCapsule = () => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    deliveryDate: '',
    recipient_email: ''
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAnalyze = async () => {
    if (!formData.content.trim()) {
      toast.error('Please write some content to analyze');
      return;
    }

    setIsAnalyzing(true);
    try {
      // Simulate AI analysis (in a real app, this would call your backend)
      // For now, we'll use a mock analysis that the backend will redo
      const mockAnalysis = {
        sentiment: 'positive',
        keywords: ['future', 'excited', 'goals'],
        themes: ['optimism', 'planning'],
        confidence: 0.85
      };
      setAiAnalysis(mockAnalysis);
      toast.success('Content analyzed successfully!');
    } catch (error) {
      toast.error('Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.content || !formData.deliveryDate) {
      toast.error('Please fill in all fields');
      return;
    }

    const deliveryDate = new Date(formData.deliveryDate);
    if (deliveryDate <= new Date()) {
      toast.error('Please choose a time from now onward');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await capsuleAPI.createCapsule({
        ...formData,
        deliveryDate: deliveryDate.toISOString()
      });

      if (response.data.success) {
        toast.success('Time capsule created successfully!');
        navigate('/my-capsules');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create capsule';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const minDate = new Date(); // Current date and time
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() + 10); // 10 years from now

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Compose Time Capsule</h1>
          <p className="text-gray-600 mt-2">Write a message to your future self</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Capsule Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Give your capsule a meaningful title"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
              </div>

              {/* Recipient Email */}
              <div>
                <label htmlFor="recipient_email" className="block text-sm font-medium text-gray-700 mb-2">
                  Recipient Email *
                </label>
                <input
                  type="email"
                  id="recipient_email"
                  name="recipient_email"
                  value={formData.recipient_email}
                  onChange={handleChange}
                  placeholder="Enter the recipient's email address"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
                <p className="text-sm text-gray-500 mt-2">
                  Who should receive this time capsule?
                </p>
              </div>

              {/* Delivery Date & Time */}
              <div>
                <label htmlFor="deliveryDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Delivery Date & Time *
                </label>
                <input
                  type="datetime-local"
                  id="deliveryDate"
                  name="deliveryDate"
                  value={formData.deliveryDate}
                  onChange={handleChange}
                  min={minDate.toISOString().slice(0, 16)}
                  max={maxDate.toISOString().slice(0, 16)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
                <p className="text-sm text-gray-500 mt-2">
                  Choose when you want to receive this message (must be in the future)
                </p>
              </div>

              {/* Content */}
              <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                  Your Message *
                </label>
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  rows="8"
                  placeholder="Write your thoughts, dreams, goals, or anything you want to remember..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none"
                  required
                />
                <div className="flex items-center justify-between mt-2">
                  <p className="text-sm text-gray-500">
                    {formData.content.length} characters
                  </p>
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={!formData.content.trim() || isAnalyzing}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isAnalyzing ? (
                      <>
                        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <span>🤖</span>
                        <span>Analyze Content</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => navigate('/my-capsules')}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                      Creating Capsule...
                    </span>
                  ) : (
                    'Create Time Capsule'
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* AI Analysis Section */}
          <div>
            <AIAnalysisBox
              content={formData.content}
              isLoading={isAnalyzing}
              analysis={aiAnalysis}
            />

            {/* Tips Section */}
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-yellow-800 mb-3 flex items-center">
                <span className="mr-2">💡</span>
                Writing Tips
              </h3>
              <ul className="space-y-2 text-sm text-yellow-700">
                <li>• Write about your current thoughts and feelings</li>
                <li>• Share your goals and aspirations</li>
                <li>• Describe your daily life and experiences</li>
                <li>• Include messages of encouragement for your future self</li>
                <li>• Be authentic and honest</li>
              </ul>
            </div>

            {/* Preview Section */}
            {formData.title && (
              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center">
                  <span className="mr-2">👀</span>
                  Preview
                </h3>
                <div className="space-y-2 text-sm text-blue-700">
                  <p><strong>Title:</strong> {formData.title}</p>
                  {formData.deliveryDate && (
                    <p>
                      <strong>Delivery:</strong>{' '}
                      {new Date(formData.deliveryDate).toLocaleString()}
                    </p>
                  )}
                  {formData.content && (
                    <p>
                      <strong>Preview:</strong>{' '}
                      {formData.content.length > 100
                        ? `${formData.content.substring(0, 100)}...`
                        : formData.content
                      }
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComposeCapsule;
