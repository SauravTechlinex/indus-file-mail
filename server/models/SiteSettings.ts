import mongoose, { Document, Schema } from 'mongoose';

export interface IProfitEntry {
  id: string;
  date: string;
  txnId: string;
  particulars: string;
  type: 'CREDIT' | 'WITHDRAWAL';
  method: string;
  amount: number;
  status: 'Settled' | 'Processing';
}

export interface IOwnerProfile {
  name: string;
  address: string;
  pinCode: string;
  email: string;
  phone: string;
  nominee: string;
  nomineeRelation: string;
}

export interface IProfileUpdateRequest {
  id: string;
  submittedAt: string;
  status: 'Pending Verification' | 'Verified' | 'Discrepancy Flagged';
  proposedValues: IOwnerProfile;
  changedFields: string[];
  adminRemark?: string;
}

export interface IRefundConfig {
  refundEnabled: boolean;
  refundAmount: number;
  refundStatus: 'Initiated' | 'Processing' | 'Credit';
  refundReference: string;
  refundNote: string;
}

export interface ISiteSettings extends Document {
  key: string;
  maintenanceMode: boolean;
  maintenanceTitle: string;
  maintenanceMessage: string;
  maintenanceEta: string;
  announcementEnabled: boolean;
  announcementText: string;
  liveChatEnabled: boolean;
  profitTransferEnabled: boolean;
  profitEntries: IProfitEntry[];
  refundConfig?: IRefundConfig;
  ownerProfile?: IOwnerProfile;
  profileUpdateRequest?: IProfileUpdateRequest | null;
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
    liveChatEnabled: { type: Boolean, default: true },
    profitTransferEnabled: { type: Boolean, default: false },
    profitEntries: { type: Schema.Types.Mixed, default: [] },
    refundConfig: { type: Schema.Types.Mixed, default: null },
    ownerProfile: { type: Schema.Types.Mixed, default: null },
    profileUpdateRequest: { type: Schema.Types.Mixed, default: null },
    updatedBy: { type: String, default: 'IndusAdmin@2026' },
  },
  { timestamps: true }
);

export const SiteSettings =
  (mongoose.models.SiteSettings as mongoose.Model<ISiteSettings>) ||
  mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
