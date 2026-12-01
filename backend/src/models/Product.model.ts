import mongoose, { Document, Schema } from 'mongoose';

export type ProductCategory =
  | 'kurti'
  | 'saree'
  | 'dress'
  | 'nightwear'
  | 'bottoms'
  | 'dupatta'
  | 'accessory'
  | 'other';

export interface IProduct extends Document {
  sku: string; // e.g. KRT-1001, SAR-1002
  name: string; // e.g. Cotton Floral Daily Kurti
  category: ProductCategory;
  categoryLabel: string;
  costPrice: number; // Wholesale purchase price in INR
  sellingPrice: number; // Retail selling price in INR
  stockQuantity: number; // Available pieces in the shop
  lowStockThreshold: number; // Trigger warning when stock <= threshold (default 3)
  sizes: string[]; // e.g. ['M', 'L', 'XL'], ['Free Size']
  color?: string;
  fabric?: string;
  description?: string;
  ownerId: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    sku: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required.'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters.'],
    },
    category: {
      type: String,
      enum: [
        'kurti',
        'saree',
        'dress',
        'nightwear',
        'bottoms',
        'dupatta',
        'accessory',
        'other',
      ],
      required: [true, 'Please select a garment category.'],
      default: 'kurti',
      index: true,
    },
    categoryLabel: {
      type: String,
      required: true,
      default: 'Kurti / Top',
    },
    costPrice: {
      type: Number,
      required: [true, 'Purchase cost price is required.'],
      min: [0, 'Cost price cannot be negative.'],
      default: 0,
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required.'],
      min: [0, 'Selling price cannot be negative.'],
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Stock quantity is required.'],
      min: [0, 'Stock quantity cannot be negative.'],
      default: 1,
    },
    lowStockThreshold: {
      type: Number,
      required: true,
      min: [0, 'Threshold cannot be negative.'],
      default: 3,
    },
    sizes: {
      type: [String],
      default: ['Free Size'],
    },
    color: {
      type: String,
      trim: true,
      default: '',
    },
    fabric: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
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
    isActive: {
      type: Boolean,
      default: true,
      index: true,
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

// Compound indexes for fast searching and boutique-level isolation
ProductSchema.index({ ownerId: 1, category: 1, isActive: 1 });
ProductSchema.index({ ownerId: 1, sku: 1 });
ProductSchema.index({ ownerId: 1, name: 'text', fabric: 'text' });

export const Product = mongoose.model<IProduct>('Product', ProductSchema);
