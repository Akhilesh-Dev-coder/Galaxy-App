import mongoose, { Document, Model, Schema } from 'mongoose';

export type GarmentType =
  | 'blouse'
  | 'churidar'
  | 'custom_dress'
  | 'kurti'
  | 'alteration'
  | 'other';

export type OrderStatus =
  | 'new_order'
  | 'measurements_taken'
  | 'stitching_in_progress'
  | 'ready_for_collection'
  | 'delivered';

export type PaymentMethod = 'cash' | 'upi' | 'card';

export interface IPaymentRecord {
  amount: number;
  date: Date;
  method: PaymentMethod;
  notes?: string;
}

export interface IStitchingOrder extends Document {
  orderNumber: string; // e.g. ORD-1001
  customerId: mongoose.Types.ObjectId;
  customerName: string;
  customerPhone: string;
  ownerId: mongoose.Types.ObjectId;

  // Garment Details
  garmentType: GarmentType;
  garmentLabel: string; // e.g. "Blouse Stitching"
  quantity: number;
  stitchingCharge: number; // per piece
  totalAmount: number; // stitchingCharge * quantity
  fabricDetails: string; // color, fabric type, pattern
  designNotes: string; // neck cut, lining, piping, dori
  measurements: Record<string, any>; // snapshot of measurements

  // Dates
  orderDate: Date;
  expectedDeliveryDate: Date;
  deliveredAt?: Date;

  // Status & Payments
  status: OrderStatus;
  advancePayment: number;
  remainingBalance: number; // "Money still to collect"
  paymentStatus: 'pending' | 'partially_paid' | 'fully_paid';
  paymentHistory: IPaymentRecord[];

  createdAt: Date;
  updatedAt: Date;
}

const PaymentRecordSchema = new Schema<IPaymentRecord>(
  {
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    method: {
      type: String,
      enum: ['cash', 'upi', 'card'],
      default: 'cash',
    },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const StitchingOrderSchema = new Schema<IStitchingOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    garmentType: {
      type: String,
      enum: ['blouse', 'churidar', 'custom_dress', 'kurti', 'alteration', 'other'],
      required: true,
    },
    garmentLabel: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    stitchingCharge: {
      type: Number,
      required: true,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    fabricDetails: {
      type: String,
      trim: true,
      default: '',
    },
    designNotes: {
      type: String,
      trim: true,
      default: '',
    },
    measurements: {
      type: Schema.Types.Mixed,
      default: {},
    },
    orderDate: {
      type: Date,
      default: Date.now,
    },
    expectedDeliveryDate: {
      type: Date,
      required: [true, 'Please select the expected delivery date.'],
      index: true,
    },
    deliveredAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: [
        'new_order',
        'measurements_taken',
        'stitching_in_progress',
        'ready_for_collection',
        'delivered',
      ],
      default: 'new_order',
      index: true,
    },
    advancePayment: {
      type: Number,
      default: 0,
      min: 0,
    },
    remainingBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'partially_paid', 'fully_paid'],
      default: 'pending',
    },
    paymentHistory: [PaymentRecordSchema],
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

// Compound indexes for fast filtering
StitchingOrderSchema.index({ ownerId: 1, status: 1 });
StitchingOrderSchema.index({ ownerId: 1, expectedDeliveryDate: 1 });
StitchingOrderSchema.index({ ownerId: 1, orderNumber: 1 }, { unique: true });

export const StitchingOrder: Model<IStitchingOrder> = mongoose.model<IStitchingOrder>(
  'StitchingOrder',
  StitchingOrderSchema
);
