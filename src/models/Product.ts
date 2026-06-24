import { Schema, model, Document, Types } from 'mongoose';

export type ProductCategory = 'snack' | 'drink' | 'merchandise' | 'other';

export interface IProduct extends Document {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  companyId: Types.ObjectId;
  name: string;
  sku?: string;
  category: ProductCategory;
  price: number;
  costPrice: number;
  stock: number;
  reorderThreshold: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    branchId:         { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    companyId:        { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name:             { type: String, required: true, trim: true },
    sku:              { type: String, trim: true },
    category:         { type: String, enum: ['snack', 'drink', 'merchandise', 'other'], required: true },
    price:            { type: Number, required: true, min: 0 },
    costPrice:        { type: Number, required: true, min: 0 },
    stock:            { type: Number, default: 0, min: 0 },
    reorderThreshold: { type: Number, default: 5, min: 0 },
    isActive:         { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ branchId: 1, category: 1 });
productSchema.index({ branchId: 1, stock: 1 }); // for low-stock scan

export const Product = model<IProduct>('Product', productSchema);
