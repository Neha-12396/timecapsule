const mongoose = require('mongoose');

const connectDB = async () => {
  console.log('Environment Variables:', process.env); // Log environment variables
  console.log('MongoDB URI:', process.env.MONGODB_URI); // Log the URI
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
