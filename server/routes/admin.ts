import { NextFunction, Request, Response, Router } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { SiteSettings } from '../models/SiteSettings.js';
import { User } from '../models/User.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'indus_secret_jwt_key_2026';

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'IndusAdmin@2026';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Indus#Master@Admin99';

const DEFAULT_OWNER_PROFILE = {
  name: 'Milan Biswas',
  address: 'Bagangram North 24 Parganes',
  pinCode: '743251',
  email: '',
  phone: '+91 9339492781',
  nominee: 'Usha Rani Biswas',
  nomineeRelation: 'Mother',
};

const DEFAULT_REFUND_CONFIG = {
  refundEnabled: false,
  refundAmount: 0,
  refundStatus: 'Initiated' as 'Initiated' | 'Processing' | 'Credit',
  refundReference: 'REF-IL-2026-WB-7983',
  refundNote: 'Refund disbursement to registered SBI Bank Account.',
};

const DEFAULT_TIER_CHANGE_CONFIG = {
  allowTierChangeRequest: true,
  tierLockMessage: 'You will no longer be able to upgrade or downgrade the tier directly.',
  tierRequest: null as Record<string, unknown> | null,
};

// In-memory fallback when MongoDB is not connected
let memorySettings = {
  maintenanceMode: false,
  maintenanceCountries: ['India'],
  maintenanceTitle: 'Scheduled System & Treasury Maintenance',
  maintenanceMessage:
    'The Indus Limited Operator Portal is currently undergoing scheduled security upgrades and treasury ledger synchronization. Normal access will resume shortly.',
  maintenanceEta: 'Launching Very Soon',
  announcementEnabled: false,
  announcementText: 'All Tier 2 RSPD Protocol records and NOC certificates are now live.',
  importantTickerEnabled: false,
  liveChatEnabled: true,
  profitTransferEnabled: false,
  profitEntries: [] as Array<Record<string, unknown>>,
  refundConfig: DEFAULT_REFUND_CONFIG,
  tierChangeConfig: DEFAULT_TIER_CHANGE_CONFIG,
  ownerProfile: DEFAULT_OWNER_PROFILE,
  profileUpdateRequest: null as Record<string, unknown> | null,
  updatedBy: ADMIN_USERNAME,
  updatedAt: new Date().toISOString(),
};

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Admin authorization token required.' });
    return;
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { role?: string; username?: string };
    if (decoded.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Forbidden: Admin privileges required.' });
      return;
    }
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired admin token.' });
  }
}

// POST /api/admin/login
router.post('/login', (req: Request, res: Response): void => {
  const cleanUser = String(req.body?.username || '').trim();
  const cleanPass = String(req.body?.password || '').trim();

  if (!cleanUser || !cleanPass) {
    res.status(400).json({ success: false, message: 'Admin username and password are required.' });
    return;
  }

  if (cleanUser !== ADMIN_USERNAME || cleanPass !== ADMIN_PASSWORD) {
    res.status(401).json({
      success: false,
      message: 'Invalid administrator credentials. Access denied.',
    });
    return;
  }

  const token = jwt.sign(
    { id: 'indus_root_admin', username: ADMIN_USERNAME, role: 'admin' },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    success: true,
    token,
    admin: {
      username: ADMIN_USERNAME,
      name: 'Indus Root Administrator',
      role: 'admin',
    },
  });
});

// GET /api/admin/status (also mounted publicly at /api/site/status)
export async function getSiteStatusHandler(_req: Request, res: Response): Promise<void> {
  try {
    if (mongoose.connection.readyState === 1) {
      let settings = await SiteSettings.findOne({ key: 'global' }).lean();
      if (!settings) {
        settings = (await SiteSettings.create({ key: 'global' })).toObject();
      }
      res.json({
        success: true,
        settings: {
          maintenanceMode: settings.maintenanceMode,
          maintenanceCountries: Array.isArray(settings.maintenanceCountries) ? settings.maintenanceCountries : ['India'],
          maintenanceTitle: settings.maintenanceTitle,
          maintenanceMessage: settings.maintenanceMessage,
          maintenanceEta: settings.maintenanceEta,
          announcementEnabled: settings.announcementEnabled,
          announcementText: settings.announcementText,
          importantTickerEnabled: Boolean(settings.importantTickerEnabled),
          liveChatEnabled: settings.liveChatEnabled,
          profitTransferEnabled: Boolean(settings.profitTransferEnabled),
          profitEntries: Array.isArray(settings.profitEntries) ? settings.profitEntries : [],
          refundConfig: settings.refundConfig || DEFAULT_REFUND_CONFIG,
          tierChangeConfig: settings.tierChangeConfig || DEFAULT_TIER_CHANGE_CONFIG,
          ownerProfile: settings.ownerProfile || DEFAULT_OWNER_PROFILE,
          profileUpdateRequest: settings.profileUpdateRequest || null,
          updatedBy: settings.updatedBy,
          updatedAt: settings.updatedAt,
        },
      });
      return;
    }
  } catch (err) {
    console.error('Error fetching site settings:', err);
  }
  res.json({ success: true, settings: memorySettings });
}

// PUT /api/admin/settings
router.put('/settings', requireAdminAuth, async (req: Request, res: Response): Promise<void> => {
  const payload = {
    maintenanceMode: Boolean(req.body?.maintenanceMode),
    maintenanceCountries: Array.isArray(req.body?.maintenanceCountries)
      ? req.body.maintenanceCountries.map(String)
      : memorySettings.maintenanceCountries,
    maintenanceTitle: String(req.body?.maintenanceTitle || memorySettings.maintenanceTitle),
    maintenanceMessage: String(req.body?.maintenanceMessage || memorySettings.maintenanceMessage),
    maintenanceEta: String(req.body?.maintenanceEta || memorySettings.maintenanceEta),
    announcementEnabled: Boolean(req.body?.announcementEnabled),
    announcementText: String(req.body?.announcementText || memorySettings.announcementText),
    importantTickerEnabled: Boolean(req.body?.importantTickerEnabled),
    liveChatEnabled: Boolean(req.body?.liveChatEnabled),
    profitTransferEnabled: Boolean(req.body?.profitTransferEnabled),
    profitEntries: Array.isArray(req.body?.profitEntries) ? req.body.profitEntries : memorySettings.profitEntries,
    refundConfig: req.body?.refundConfig || memorySettings.refundConfig,
    tierChangeConfig: req.body?.tierChangeConfig || memorySettings.tierChangeConfig,
    ownerProfile: req.body?.ownerProfile || memorySettings.ownerProfile,
    profileUpdateRequest:
      req.body?.profileUpdateRequest !== undefined
        ? req.body.profileUpdateRequest
        : memorySettings.profileUpdateRequest,
    updatedBy: ADMIN_USERNAME,
    updatedAt: new Date().toISOString(),
  };

  memorySettings = payload;

  try {
    if (mongoose.connection.readyState === 1) {
      const updated = await SiteSettings.findOneAndUpdate(
        { key: 'global' },
        { $set: payload },
        { new: true, upsert: true }
      ).lean();
      res.json({ success: true, settings: updated });
      return;
    }
  } catch (err) {
    console.error('Error saving site settings:', err);
  }

  res.json({ success: true, settings: memorySettings });
});

// Public endpoint for operator to submit profile edit request for admin verification
export async function submitProfileRequestHandler(req: Request, res: Response): Promise<void> {
  const profileUpdateRequest = req.body?.profileUpdateRequest;
  if (!profileUpdateRequest) {
    res.status(400).json({ success: false, message: 'profileUpdateRequest is required.' });
    return;
  }

  memorySettings = {
    ...memorySettings,
    profileUpdateRequest,
    updatedAt: new Date().toISOString(),
  };

  try {
    if (mongoose.connection.readyState === 1) {
      await SiteSettings.findOneAndUpdate(
        { key: 'global' },
        { $set: { profileUpdateRequest } },
        { upsert: true }
      );
    }
  } catch (err) {
    console.error('Error saving profile update request:', err);
  }

  res.json({ success: true, profileUpdateRequest });
}

// Public endpoint for operator to submit tier upgrade/downgrade request
export async function submitTierRequestHandler(req: Request, res: Response): Promise<void> {
  const tierRequest = req.body?.tierRequest;
  if (!tierRequest) {
    res.status(400).json({ success: false, message: 'tierRequest is required.' });
    return;
  }

  const nextTierConfig = {
    ...(memorySettings.tierChangeConfig || DEFAULT_TIER_CHANGE_CONFIG),
    tierRequest,
  };

  memorySettings = {
    ...memorySettings,
    tierChangeConfig: nextTierConfig,
    updatedAt: new Date().toISOString(),
  };

  try {
    if (mongoose.connection.readyState === 1) {
      await SiteSettings.findOneAndUpdate(
        { key: 'global' },
        { $set: { tierChangeConfig: nextTierConfig } },
        { upsert: true }
      );
    }
  } catch (err) {
    console.error('Error saving tier request:', err);
  }

  res.json({ success: true, tierRequest });
}

// GET /api/admin/users
router.get('/users', requireAdminAuth, async (_req: Request, res: Response): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 1) {
      const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
      res.json({ success: true, users });
      return;
    }
  } catch (err) {
    console.error('Error fetching users:', err);
  }

  res.json({
    success: true,
    users: [
      {
        _id: 'milan_biswas_verified',
        username: 'indus@milan@2026',
        name: 'Milan Biswas',
        operatorNodeId: 'Indus@Milan@2026',
        role: 'operator',
        phone: '9339492781',
        ckyc: '7998643-233976',
        activeTier: 'tier2',
      },
    ],
  });
});

export default router;
