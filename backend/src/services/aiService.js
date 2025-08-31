const axios = require('axios');

class AIService {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.huggingfaceApiKey = process.env.HUGGINGFACE_API_KEY;
  }

  async analyzeContent(content) {
    try {
      // Try OpenAI first
      if (this.openaiApiKey && this.openaiApiKey !== 'your_openai_api_key') {
        return await this.analyzeWithOpenAI(content);
      }
      
      // Fallback to HuggingFace
      if (this.huggingfaceApiKey) {
        return await this.analyzeWithHuggingFace(content);
      }
      
      // Fallback to simple local analysis
      return this.analyzeLocally(content);
    } catch (error) {
      console.error('AI analysis error:', error);
      return this.analyzeLocally(content);
    }
  }

  async analyzeWithOpenAI(content) {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Analyze the following text for sentiment (positive/negative/neutral), extract key keywords and themes, and provide a confidence score. Return JSON format: {sentiment: string, keywords: string[], themes: string[], confidence: number}'
          },
          {
            role: 'user',
            content: content
          }
        ],
        max_tokens: 200,
        temperature: 0.3
      },
      {
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const analysis = JSON.parse(response.data.choices[0].message.content);
    return {
      sentiment: analysis.sentiment || 'neutral',
      keywords: analysis.keywords || [],
      themes: analysis.themes || [],
      confidence: analysis.confidence || 0.7
    };
  }

  async analyzeWithHuggingFace(content) {
    // Sentiment analysis
    const sentimentResponse = await axios.post(
      'https://api-inference.huggingface.co/models/cardiffnlp/twitter-roberta-base-sentiment-latest',
      { inputs: content },
      {
        headers: {
          'Authorization': `Bearer ${this.huggingfaceApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const sentimentData = sentimentResponse.data[0];
    const sentiment = this.getSentimentFromHuggingFace(sentimentData);

    // Keyword extraction (simple implementation)
    const keywords = this.extractKeywords(content);

    return {
      sentiment,
      keywords,
      themes: this.extractThemes(content),
      confidence: 0.6
    };
  }

  getSentimentFromHuggingFace(data) {
    const labels = data.map(item => item.label);
    const scores = data.map(item => item.score);
    
    const maxScoreIndex = scores.indexOf(Math.max(...scores));
    const dominantLabel = labels[maxScoreIndex];
    
    switch (dominantLabel) {
      case 'positive': return 'positive';
      case 'negative': return 'negative';
      default: return 'neutral';
    }
  }

  extractKeywords(content) {
    // Simple keyword extraction - in production, use a proper NLP library
    const words = content.toLowerCase().split(/\s+/);
    const commonWords = new Set(['the', 'and', 'is', 'in', 'to', 'of', 'a', 'an', 'on', 'for', 'with', 'at', 'by', 'this', 'that', 'it', 'i', 'you', 'he', 'she', 'we', 'they']);
    
    const wordCount = {};
    words.forEach(word => {
      if (word.length > 3 && !commonWords.has(word)) {
        wordCount[word] = (wordCount[word] || 0) + 1;
      }
    });
    
    return Object.entries(wordCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word);
  }

  extractThemes(content) {
    // Simple theme extraction
    const themes = [];
    if (content.toLowerCase().includes('love') || content.toLowerCase().includes('heart')) {
      themes.push('love');
    }
    if (content.toLowerCase().includes('work') || content.toLowerCase().includes('career')) {
      themes.push('career');
    }
    if (content.toLowerCase().includes('family') || content.toLowerCase().includes('friend')) {
      themes.push('relationships');
    }
    if (content.toLowerCase().includes('goal') || content.toLowerCase().includes('dream')) {
      themes.push('goals');
    }
    if (content.toLowerCase().includes('travel') || content.toLowerCase().includes('adventure')) {
      themes.push('adventure');
    }
    
    return themes.length > 0 ? themes : ['general'];
  }

  analyzeLocally(content) {
    // Fallback local analysis
    const sentiment = this.getLocalSentiment(content);
    const keywords = this.extractKeywords(content);
    const themes = this.extractThemes(content);
    
    return {
      sentiment,
      keywords,
      themes,
      confidence: 0.5
    };
  }

  getLocalSentiment(content) {
    const positiveWords = ['happy', 'joy', 'love', 'excited', 'wonderful', 'amazing', 'great', 'fantastic', 'excellent'];
    const negativeWords = ['sad', 'angry', 'hate', 'terrible', 'awful', 'bad', 'horrible', 'disappointed'];
    
    const words = content.toLowerCase().split(/\s+/);
    
    let positiveCount = 0;
    let negativeCount = 0;
    
    words.forEach(word => {
      if (positiveWords.includes(word)) positiveCount++;
      if (negativeWords.includes(word)) negativeCount++;
    });
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }

  async generateReflection(capsuleContent, originalAnalysis) {
    try {
      if (this.openaiApiKey && this.openaiApiKey !== 'your_openai_api_key') {
        return await this.generateReflectionWithOpenAI(capsuleContent, originalAnalysis);
      }
      
      return this.generateReflectionLocally(capsuleContent, originalAnalysis);
    } catch (error) {
      console.error('Reflection generation error:', error);
      return this.generateReflectionLocally(capsuleContent, originalAnalysis);
    }
  }

  async generateReflectionWithOpenAI(capsuleContent, originalAnalysis) {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `Generate a thoughtful reflection note for a time capsule that was written in the past. The original message had ${originalAnalysis.sentiment} sentiment with themes of ${originalAnalysis.themes.join(', ')}. Create a warm, insightful reflection that connects the past message to the present moment.`
          },
          {
            role: 'user',
            content: `Original message: ${capsuleContent}`
          }
        ],
        max_tokens: 300,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.choices[0].message.content;
  }

  generateReflectionLocally(capsuleContent, originalAnalysis) {
    const sentiments = {
      positive: 'filled with optimism and positive energy',
      negative: 'expressing some challenges or concerns',
      neutral: 'thoughtful and reflective'
    };
    
    const themesMap = {
      love: 'matters of the heart',
      career: 'professional aspirations',
      relationships: 'connections with loved ones',
      goals: 'dreams and ambitions',
      adventure: 'exciting possibilities',
      general: 'various aspects of life'
    };
    
    const themeDescription = originalAnalysis.themes
      .map(theme => themesMap[theme] || theme)
      .join(' and ');
    
    return `Looking back at your message from the past, it's wonderful to see how you were ${sentiments[originalAnalysis.sentiment]} about ${themeDescription}. Time has a way of bringing new perspectives, and it's beautiful to reflect on how your journey has unfolded since then. Your words capture a moment in time, and now they serve as a reminder of where you've been and how far you've come.`;
  }
}

module.exports = new AIService();
