import { Document } from 'mongoose';

export interface IPassword extends Document {
  _id: string;
  userId: string;
  title: string;
  username: string;
  password: string;
  url?: string;
  notes?: string;
  category: string;
  passwordStrength: 'weak' | 'medium' | 'strong';
  createdAt: Date;
  updatedAt: Date;
  lastAccessed?: Date;
  accessCount: number;
}

export interface IPasswordFilters {
  search?: string;
  category?: string;
  passwordStrength?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface IPasswordStats {
  total: number;
  byCategory: Record<string, number>;
  passwordStrength: {
    weak: number;
    medium: number;
    strong: number;
  };
}