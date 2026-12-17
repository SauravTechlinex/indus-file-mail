import mongoose, { Document, Schema } from 'mongoose';

export interface ISiteSettings extends Document {
  key: string;
  maintenanceMode: boolean;
  maintenanceTitle: string;
  maintenanceMessage: string;
  maintenanceEta: string;
  announcementEnabled: boolean;
  announcementText: string;
  liveChatEnabled: boolean;
  updatedBy: string;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: 'global', unique: true },
    maintenanceMode: { type: Boolean, default: false },
    maintenanceTitle: {
      type: String,
      default: 'Scheduled System & Treasury Maintenance',
    },
    maintenanceMessage: {
      type: String,
      default:
        'The Indus Limited Operator Portal is currently undergoing scheduled security upgrades and treasury ledger synchronization. Normal access will resume shortly.',
    },
    maintenanceEta: { type: String, default: 'Launching Very Soon' },
    announcementEnabled: { type: Boolean, default: false },
    announcementText: {
      type: String,
      default: 'All Tier 2 RSPD Protocol records and NOC certificates are now live.',
    },
    liveChatEnabled: { type: Boolean, default: false },
    updatedBy: { type: String, default: 'IndusAdmin@2026' },
  },
  { timestamps: true }
);

export const SiteSettings =
  (mongoose.models.SiteSettings as mongoose.Model<ISiteSettings>) ||
  mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
