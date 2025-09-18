import { Document } from 'mongoose';

export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  isActive: boolean;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IUserStats {
  totalPasswords: number;
  passwordsByCategory: Record<string, number>;
  passwordStrengthDistribution: {
    weak: number;
    medium: number;
    strong: number;
  };
  recentActivity: {
    lastLogin?: Date;
    passwordsCreatedThisMonth: number;
    passwordsUpdatedThisMonth: number;
  };
}