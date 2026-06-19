import mongoose from 'mongoose';
import app from './app';
import config from './config/config';

mongoose
  .connect(config.mongo_url)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err);
    process.exit(1);
  });
