import { MESSAGE_ROLES } from '../@constants/chat.constants.js';
import { Schema, model } from 'mongoose';

const message = new Schema(
  {
    role: { type: String, enum: MESSAGE_ROLES, required: true },
    content: { type: String, required: true },
    createdAt: { type: Date },
  },
  { _id: false },
);

const conversation = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, required: true },
    title: { type: String, required: true },
    messages: { type: [message], default: [] },
  },
  { timestamps: true },
);
conversation.index({ owner: 1, updatedAt: -1 });
export const Conversation = model('Conversation', conversation);
