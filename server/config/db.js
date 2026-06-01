import mongoose from 'mongoose'

mongoose.set('bufferTimeoutMS', 30000)

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from .env')
    }

    console.log('🔄 Connecting to MongoDB...')

    const connection = await mongoose.connect(
      process.env.MONGO_URI,
      {
        serverSelectionTimeoutMS: 30000,
      }
    )

    console.log(
      '✅ MongoDB connected:',
      connection.connection.host
    )

    console.log(
      '✅ MongoDB ready state:',
      mongoose.connection.readyState
    )
  } catch (error) {
    console.error('❌ MongoDB connection failed:')
    console.error(error.message)
    process.exit(1)
  }
}

export default connectDB