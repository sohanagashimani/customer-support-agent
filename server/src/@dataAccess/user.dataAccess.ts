import { User } from '../@model/user.model.js';

export function createUser(name: string, email: string, passwordHash: string) {
  return User.create({ name, email, passwordHash });
}

export function findUserByEmail(email: string) {
  return User.findOne({ email });
}

export function findUserProfile(id: string) {
  return User.findById(id).select('name email');
}
