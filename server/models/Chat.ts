import mongoose, { Document, Schema } from 'mongoose';

export interface IChatAgent extends Document {
  id: string;
  displayName: string;
  roleTitle: string;
  createdAt: string;
}

export interface IChatMessage {
  id: string;
  senderType: 'user' | 'agent';
  senderName: string;
  senderRole?: string;
  text: string;
  timestamp: string;
}

export interface IChatSession extends Document {
  id: string;
  operatorId: string;
  operatorName: string;
  problemCategory: string;
  status: 'Open' | 'Active' | 'Closed';
  assignedAgentId?: string;
  createdAt: string;
  updatedAt: string;
  messages: IChatMessage[];
}

const ChatAgentSchema = new Schema<IChatAgent>(
  {
    id: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    roleTitle: { type: String, default: 'Support Desk' },
    createdAt: { type: String, default: () => new Date().toLocaleDateString('en-IN') },
  },
  { timestamps: false }
);

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    id: { type: String, required: true },
    senderType: { type: String, enum: ['user', 'agent'], required: true },
    senderName: { type: String, required: true },
    senderRole: { type: String },
    text: { type: String, required: true },
    timestamp: { type: String, required: true },
  },
  { _id: false }
);

const ChatSessionSchema = new Schema<IChatSession>(
  {
    id: { type: String, required: true, unique: true },
    operatorId: { type: String, required: true },
    operatorName: { type: String, required: true },
    problemCategory: { type: String, required: true },
    status: { type: String, enum: ['Open', 'Active', 'Closed'], default: 'Open' },
    assignedAgentId: { type: String },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
    messages: { type: [ChatMessageSchema], default: [] },
  },
  { timestamps: true }
);

export const ChatAgentModel =
  (mongoose.models.ChatAgent as mongoose.Model<IChatAgent>) ||
  mongoose.model<IChatAgent>('ChatAgent', ChatAgentSchema);

export const ChatSessionModel =
  (mongoose.models.ChatSession as mongoose.Model<IChatSession>) ||
  mongoose.model<IChatSession>('ChatSession', ChatSessionSchema);
