import mongoose, { Document, Model, Schema } from 'mongoose';

// Garment Measurement Interfaces (in inches)
export interface IBlouseMeasurements {
  length?: number;          // Full length (e.g. 14.5)
  chest?: number;           // Bust/Chest (e.g. 36)
  waist?: number;           // Waist/Underbust (e.g. 30)
  shoulder?: number;        // Shoulder width (e.g. 14)
  sleeveLength?: number;    // Sleeve length (e.g. 10)
  sleeveRound?: number;     // Sleeve circumference (e.g. 12)
  frontNeck?: number;       // Front neck depth (e.g. 6.5)
  backNeck?: number;        // Back neck depth (e.g. 8.5)
  armHole?: number;         // Arm hole (e.g. 16)
  apexPoint?: number;       // Shoulder to apex (e.g. 9.5)
  notes?: string;           // Special cut notes: "Deep back neck with dori", "Princess cut"
}

export interface IChuridarMeasurements {
  topLength?: number;       // Kameez/Kurti length (e.g. 42)
  chest?: number;           // Chest (e.g. 38)
  waist?: number;           // Waist (e.g. 32)
  hip?: number;             // Hip (e.g. 40)
  shoulder?: number;        // Shoulder (e.g. 14.5)
  sleeveLength?: number;    // Sleeve length (e.g. 16)
  sleeveRound?: number;     // Sleeve round (e.g. 11)
  bottomLength?: number;    // Salwar/Pant length (e.g. 38)
  bottomWaist?: number;     // Pant waist (e.g. 34)
  ankleRound?: number;      // Ankle/Mori (e.g. 12)
  notes?: string;           // "Straight cut with pocket", "Palazzo pant"
}

export interface ICustomerMeasurements {
  blouse?: IBlouseMeasurements;
  churidar?: IChuridarMeasurements;
  generalNotes?: string;
  updatedAt?: Date;
}

export interface ICustomer extends Document {
  name: string;
  phone: string;
  address?: string;
  notes?: string;
  ownerId: mongoose.Types.ObjectId;
  measurements: ICustomerMeasurements;
  totalOrdersCount: number;
  totalSpent: number;
  pendingBalance: number; // "Money still to collect"
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    name: {
      type: String,
      required: [true, 'Please enter the customer name.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
    },
    phone: {
      type: String,
      required: [true, 'Please enter the customer phone number.'],
      trim: true,
      index: true,
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    measurements: {
      blouse: {
        length: Number,
        chest: Number,
        waist: Number,
        shoulder: Number,
        sleeveLength: Number,
        sleeveRound: Number,
        frontNeck: Number,
        backNeck: Number,
        armHole: Number,
        apexPoint: Number,
        notes: String,
      },
      churidar: {
        topLength: Number,
        chest: Number,
        waist: Number,
        hip: Number,
        shoulder: Number,
        sleeveLength: Number,
        sleeveRound: Number,
        bottomLength: Number,
        bottomWaist: Number,
        ankleRound: Number,
        notes: String,
      },
      generalNotes: String,
      updatedAt: {
        type: Date,
        default: Date.now,
      },
    },
    totalOrdersCount: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    pendingBalance: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, any>) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound index: A phone number must be unique within a single boutique owner's records
CustomerSchema.index({ ownerId: 1, phone: 1 }, { unique: true });
// Search index on name for quick lookups
CustomerSchema.index({ ownerId: 1, name: 1 });

export const Customer: Model<ICustomer> = mongoose.model<ICustomer>(
  'Customer',
  CustomerSchema
);
