import mongoose, { Schema } from 'mongoose';
import { IPassword } from '../interfaces/IPassword';

const passwordSchema = new Schema<IPassword>({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  username: {
    type: String,
    required: [true, 'Username is required'],
    trim: true,
    maxlength: [100, 'Username cannot exceed 100 characters']
  },
  password: {
    type: String,
    required: [true, 'Password is required']
  },
  url: {
    type: String,
    trim: true,
    maxlength: [500, 'URL cannot exceed 500 characters'],
    validate: {
      validator: function(v: string) {
        if (!v) return true;
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Please provide a valid URL'
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: true,
    enum: ['social_media', 'banking', 'email', 'work', 'shopping', 'entertainment', 'other'],
    default: 'other'
  },
  passwordStrength: {
    type: String,
    enum: ['weak', 'medium', 'strong'],
    required: true
  },
  lastAccessed: {
    type: Date,
    default: null
  },
  accessCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better query performance
passwordSchema.index({ userId: 1, category: 1 });
passwordSchema.index({ userId: 1, title: 'text', username: 'text' });

export default mongoose.model<IPassword>('Password', passwordSchema);