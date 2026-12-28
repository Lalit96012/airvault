import mongoose from 'mongoose';

export const connectDb = (uri) => mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
export const isDbReady = () => mongoose.connection.readyState === 1;
export const disconnectDb = () => mongoose.disconnect();
