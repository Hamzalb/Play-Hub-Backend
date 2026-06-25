import { Types } from 'mongoose';
import { Product } from '../../models/Product';
import { InventoryMovement } from '../../models/InventoryMovement';
import { Alert } from '../../models/Alert';
import { AppError } from '../../middleware/error';
import { getIO } from '../../config/socket';
import { branchRoom } from '../../types';

export async function listProducts(branchId: string, category?: string, page = 1, limit = 20) {
  const query: Record<string, unknown> = { branchId, isActive: true };
  if (category) query['category'] = category;
  const skip = (page - 1) * limit;
  const [products, total] = await Promise.all([
    Product.find(query).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Product.countDocuments(query),
  ]);
  return { products, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
}

export async function getProduct(productId: string, branchId: string) {
  const p = await Product.findOne({ _id: new Types.ObjectId(productId), branchId }).lean();
  if (!p) throw new AppError('Product not found', 404);
  return p;
}

export async function createProduct(companyId: string, branchId: string, dto: {
  name: string; category: string; price: number; costPrice: number; stock?: number; reorderThreshold?: number; sku?: string;
}) {
  return (await Product.create({ companyId, branchId, ...dto })).toObject();
}

export async function updateProduct(productId: string, branchId: string, dto: Partial<{
  name: string; price: number; costPrice: number; reorderThreshold: number; isActive: boolean;
}>) {
  const p = await Product.findOneAndUpdate(
    { _id: new Types.ObjectId(productId), branchId },
    { $set: dto },
    { new: true }
  ).lean();
  if (!p) throw new AppError('Product not found', 404);
  return p;
}

export async function adjustStock(
  companyId: string, branchId: string, productId: string,
  qty: number, type: 'restock' | 'adjustment' | 'waste', note: string, userId: string
) {
  const product = await Product.findOneAndUpdate(
    { _id: new Types.ObjectId(productId), branchId },
    { $inc: { stock: qty } },
    { new: true }
  );
  if (!product) throw new AppError('Product not found', 404);

  await InventoryMovement.create({
    branchId,
    productId: new Types.ObjectId(productId),
    type,
    qty,
    stockAfter: product.stock,
    note,
    createdBy: new Types.ObjectId(userId),
  });

  // Low-stock check
  if (product.stock <= product.reorderThreshold) {
    const exists = await Alert.findOne({ branchId, type: 'low_stock', refId: new Types.ObjectId(productId), isResolved: false });
    if (!exists) {
      const alert = await Alert.create({
        branchId, companyId,
        type: 'low_stock', severity: 'warning',
        title: `Low stock: ${product.name}`,
        message: `${product.name} has ${product.stock} units left (threshold: ${product.reorderThreshold})`,
        refModel: 'Product', refId: new Types.ObjectId(productId),
      });
      try { getIO().to(branchRoom(branchId)).emit('alert:new', { alertId: alert._id.toString() }); }
      catch {/* ignore */}
    }
  }

  return product.toObject();
}

export async function listMovements(branchId: string, productId?: string) {
  const query: Record<string, unknown> = { branchId };
  if (productId) query['productId'] = new Types.ObjectId(productId);
  return InventoryMovement.find(query).sort({ createdAt: -1 }).limit(200).lean();
}
