import { Schema, model, Document, Types } from 'mongoose';

export type MovementType = 'restock' | 'sale' | 'adjustment' | 'waste';

export interface IInventoryMovement extends Document {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  productId: Types.ObjectId;
  type: MovementType;
  qty: number;              // positive = in, negative = out
  stockAfter: number;
  note?: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
}

const inventoryMovementSchema = new Schema<IInventoryMovement>(
  {
    branchId:   { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    productId:  { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    type:       { type: String, enum: ['restock', 'sale', 'adjustment', 'waste'], required: true },
    qty:        { type: Number, required: true },
    stockAfter: { type: Number, required: true },
    note:       { type: String },
    createdBy:  { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const InventoryMovement = model<IInventoryMovement>('InventoryMovement', inventoryMovementSchema);
