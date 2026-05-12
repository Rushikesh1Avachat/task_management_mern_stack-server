import mongoose from 'mongoose';
import dns from 'dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);

function maskMongoUri(uri) {
  if (!uri) return uri;
  // mongodb+srv://user:pass@host/... -> mongodb+srv://user:***@host/...
  return uri.replace(/(mongodb\+srv:\/\/[^:]+):[^@]+@/, '$1:***@');
}

const connectDB = async () => {
  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    console.error('❌ MONGODB_URI is missing in environment variables.');
    process.exit(1);
  }

  const masked = maskMongoUri(mongodbUri);
  console.log('ℹ️ Attempting MongoDB connection with URI:', masked);

  const attempts = 3;
  const delayMs = 3000;

  for (let i = 1; i <= attempts; i++) {
    try {
      await mongoose.connect(mongodbUri, {
        serverSelectionTimeoutMS: 10000,
      });

      console.log('✅ MongoDB Connected Successfully');
      return;
    } catch (error) {
      console.error(`❌ MongoDB Connection Error (attempt ${i}/${attempts}):`, {
        name: error?.name,
        message: error?.message,
        code: error?.code,
      });

      if (i === attempts) {
        process.exit(1);
      }

      await new Promise((res) => setTimeout(res, delayMs));
    }
  }
};

export default connectDB;

