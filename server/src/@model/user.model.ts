import { Schema, model } from 'mongoose';

export const User = model(
  'User',
  new Schema({
    name: { type: String },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
  }),
);
