import { NextFunction, Request, Response, Router } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { ChatAgentModel, ChatSessionModel, IChatMessage } from '../models/Chat.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'indus_secret_jwt_key_2026';

const DEFAULT_AGENTS = [
  { id: 'agent-support-1', displayName: 'Agent Priya Sharma', roleTitle: 'Operator Support Desk', createdAt: '2026-12-01' },
  { id: 'agent-treasury-2', displayName: 'Officer R. Sen', roleTitle: 'Treasury & Settlement Desk', createdAt: '2026-12-01' },
  { id: 'agent-legal-3', displayName: 'Advisor A. Roy', roleTitle: 'Legal & Compliance Desk', createdAt: '2026-12-01' },
];

let memoryAgents = [...DEFAULT_AGENTS];
let memorySessions: Array<{
  id: string;
  operatorId: string;
  operatorName: string;
  problemCategory: string;
  status: 'Open' | 'Active' | 'Closed';
  assignedAgentId?: string;
  createdAt: string;
  updatedAt: string;
  messages: IChatMessage[];
}> = [];

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Admin token required.' });
    return;
  }
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET) as { role?: string };
    if (decoded.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
}

// GET /api/chat/agents
router.get('/agents', async (_req: Request, res: Response): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 1) {
      let agents = await ChatAgentModel.find().lean();
      if (agents.length === 0) {
        await ChatAgentModel.insertMany(DEFAULT_AGENTS);
        agents = await ChatAgentModel.find().lean();
      }
      res.json({ success: true, agents });
      return;
    }
  } catch (err) {
    console.error('Error fetching chat agents:', err);
  }
  res.json({ success: true, agents: memoryAgents });
});

// POST /api/chat/agents
router.post('/agents', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const displayName = String(req.body?.displayName || '').trim();
  const roleTitle = String(req.body?.roleTitle || 'Support Desk').trim();
  if (!displayName) {
    res.status(400).json({ success: false, message: 'Agent displayName is required.' });
    return;
  }

  const newAgent = {
    id: String(req.body?.id || `agent-${Date.now()}`),
    displayName,
    roleTitle,
    createdAt: new Date().toLocaleDateString('en-IN'),
  };

  memoryAgents = [...memoryAgents, newAgent];

  try {
    if (mongoose.connection.readyState === 1) {
      await ChatAgentModel.create(newAgent);
    }
  } catch (err) {
    console.error('Error creating chat agent:', err);
  }

  res.status(201).json({ success: true, agent: newAgent });
});

// DELETE /api/chat/agents/:id
router.delete('/agents/:id', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  memoryAgents = memoryAgents.filter((a) => a.id !== id);
  try {
    if (mongoose.connection.readyState === 1) {
      await ChatAgentModel.deleteOne({ id });
    }
  } catch (err) {
    console.error('Error deleting chat agent:', err);
  }
  res.json({ success: true });
});

// GET /api/chat/sessions
router.get('/sessions', async (req: Request, res: Response): Promise<void> => {
  const operatorId = req.query.operatorId ? String(req.query.operatorId) : null;
  try {
    if (mongoose.connection.readyState === 1) {
      const filter = operatorId ? { operatorId } : {};
      const sessions = await ChatSessionModel.find(filter).sort({ _id: -1 }).lean();
      res.json({ success: true, sessions });
      return;
    }
  } catch (err) {
    console.error('Error fetching chat sessions:', err);
  }
  const filtered = operatorId ? memorySessions.filter((s) => s.operatorId === operatorId) : memorySessions;
  res.json({ success: true, sessions: filtered });
});

// POST /api/chat/sessions
router.post('/sessions', async (req: Request, res: Response): Promise<void> => {
  const { id, operatorId, operatorName, problemCategory, messages, createdAt, updatedAt } = req.body || {};
  if (!operatorId || !problemCategory || !Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ success: false, message: 'Invalid chat session payload.' });
    return;
  }

  const sessionObj = {
    id: String(id || `CHAT-${Math.floor(1000 + Math.random() * 9000)}`),
    operatorId: String(operatorId),
    operatorName: String(operatorName || 'Operator'),
    problemCategory: String(problemCategory),
    status: 'Open' as const,
    createdAt: String(createdAt || new Date().toLocaleString('en-IN')),
    updatedAt: String(updatedAt || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })),
    messages: messages as IChatMessage[],
  };

  memorySessions = [sessionObj, ...memorySessions];

  try {
    if (mongoose.connection.readyState === 1) {
      await ChatSessionModel.create(sessionObj);
    }
  } catch (err) {
    console.error('Error creating chat session:', err);
  }

  res.status(201).json({ success: true, session: sessionObj });
});

// POST /api/chat/sessions/:id/messages
router.post('/sessions/:id/messages', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { message, status, assignedAgentId } = req.body || {};
  if (!message?.text) {
    res.status(400).json({ success: false, message: 'Message text is required.' });
    return;
  }

  memorySessions = memorySessions.map((s) => {
    if (s.id !== id) return s;
    return {
      ...s,
      status: status || s.status,
      assignedAgentId: assignedAgentId || s.assignedAgentId,
      updatedAt: message.timestamp || s.updatedAt,
      messages: [...s.messages, message],
    };
  });

  try {
    if (mongoose.connection.readyState === 1) {
      const update: Record<string, unknown> = {
        $push: { messages: message },
        $set: {
          updatedAt: message.timestamp,
          ...(status ? { status } : {}),
          ...(assignedAgentId ? { assignedAgentId } : {}),
        },
      };
      const updated = await ChatSessionModel.findOneAndUpdate({ id }, update, { new: true }).lean();
      res.json({ success: true, session: updated });
      return;
    }
  } catch (err) {
    console.error('Error appending chat message:', err);
  }

  res.json({ success: true, session: memorySessions.find((s) => s.id === id) });
});

// PATCH /api/chat/sessions/:id
router.patch('/sessions/:id', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { status } = req.body || {};

  memorySessions = memorySessions.map((s) => (s.id === id ? { ...s, status } : s));

  try {
    if (mongoose.connection.readyState === 1) {
      const updated = await ChatSessionModel.findOneAndUpdate({ id }, { $set: { status } }, { new: true }).lean();
      res.json({ success: true, session: updated });
      return;
    }
  } catch (err) {
    console.error('Error updating chat session status:', err);
  }

  res.json({ success: true });
});

// DELETE /api/chat/sessions/:id (delete a single chat session)
router.delete('/sessions/:id', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  memorySessions = memorySessions.filter((s) => s.id !== id);
  try {
    if (mongoose.connection.readyState === 1) {
      await ChatSessionModel.deleteOne({ id });
    }
  } catch (err) {
    console.error('Error deleting chat session:', err);
  }
  res.json({ success: true });
});

// DELETE /api/chat/sessions (clear all chat history)
router.delete('/sessions', requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  memorySessions = [];
  try {
    if (mongoose.connection.readyState === 1) {
      await ChatSessionModel.deleteMany({});
    }
  } catch (err) {
    console.error('Error clearing chat history:', err);
  }
  res.json({ success: true });
});

export default router;
