import {
  MAX_CONVERSATION_MESSAGES,
  MAX_HISTORY_RESULTS,
} from '../@constants/chat.constants.js';
import { Conversation } from '../@model/conversation.model.js';

export function listConversations(owner: string) {
  return Conversation.find({ owner })
    .select('title updatedAt')
    .sort({ updatedAt: -1 })
    .limit(MAX_HISTORY_RESULTS);
}

export function findConversation(owner: string, id: string) {
  return Conversation.findOne({ owner, _id: id });
}

export function deleteConversation(owner: string, id: string) {
  return Conversation.deleteOne({ owner, _id: id });
}

type NewMessage = { role: 'user' | 'assistant'; content: string; createdAt: Date };

export function saveTurn(
  owner: string,
  id: string | undefined,
  title: string,
  messages: NewMessage[],
) {
  if (!id) {
    return Conversation.create({ owner, title, messages });
  }

  return Conversation.findOneAndUpdate(
    {
      owner,
      _id: id,
      [`messages.${MAX_CONVERSATION_MESSAGES - messages.length}`]: { $exists: false },
    },
    { $push: { messages: { $each: messages } } },
    { new: true },
  );
}
