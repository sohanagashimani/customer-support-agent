import { SERVER_HOST } from '../@constants/server.constants.js';
import mongoose from 'mongoose';
import { config } from '../@config/env.config.js';
import { User } from '../@model/user.model.js';
import { createServer } from './createServer.js';

export async function createLocalServer() {
  await mongoose.connect(config.MONGODB_URI);
  await User.init();

  return createServer().listen(config.PORT, SERVER_HOST, () => {
    console.log(`Support API listening on ${config.PORT}`);
  });
}
