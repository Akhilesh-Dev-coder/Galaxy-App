import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Product, ProductCategory } from '../models/Product.model';
import {
  CreateProductInput,
  UpdateProductInput,
  AdjustStockInput,
} from '../schemas/product.schema';

export const getCategoryLabel = (category: ProductCategory): string => {
  switch (category) {
    case 'kurti':
      return 'Kurti / Top';
    case 'saree':
      return 'Saree';
    case 'dress':
      return 'Dress / Gown';
    case 'nightwear':
      return 'Nightwear / Nighty';
    case 'bottoms':
      return 'Leggings / Bottoms';
    case 'dupatta':
      return 'Dupatta / Shawl';
    case 'accessory':
      return 'Accessory';
    case 'other':
    default:
      return 'Ready-Made Garment';
  }
};

export const getCategorySkuPrefix = (category: ProductCategory): string => {
  switch (category) {
    case 'kurti':
      return 'KRT';
    case 'saree':
      return 'SAR';
    case 'dress':
      return 'DRS';
    case 'nightwear':
      return 'NGT';
    case 'bottoms':
      return 'BTM';
    case 'dupatta':
      return 'DPT';
    case 'accessory':
      return 'ACC';
    case 'other':
    default:
      return 'ITM';
  }
};

export const createProduct = async (
  req: Request<{}, {}, CreateProductInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const {
      name,
      category = 'kurti',
      costPrice = 0,
      sellingPrice,
      stockQuantity = 1,
      lowStockThreshold = 3,
      sizes = ['Free Size'],
      color = '',
      fabric = '',
      description = '',
    } = req.body;

    // Generate human-friendly sequential SKU (e.g. KRT-1001)
    const existingCount = await Product.countDocuments({ ownerId });
    const prefix = getCategorySkuPrefix(category);
    const sku = `${prefix}-${1001 + existingCount}`;

    const product = await Product.create({
      sku,
      name,
      category,
      categoryLabel: getCategoryLabel(category),
      costPrice,
      sellingPrice,
      stockQuantity,
      lowStockThreshold,
      sizes: sizes.length > 0 ? sizes : ['Free Size'],
      color,
      fabric,
      description,
      ownerId,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: `${name} (${sku}) added to inventory.`,
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { category, search, isLowStock } = req.query;

    const query: any = { ownerId, isActive: true };

    if (category && typeof category === 'string' && category !== 'all') {
      query.category = category;
    }

    if (isLowStock === 'true') {
      // Find items where stockQuantity <= lowStockThreshold
      query.$expr = { $lte: ['$stockQuantity', '$lowStockThreshold'] };
    }

    if (search && typeof search === 'string' && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { sku: searchRegex },
        { fabric: searchRegex },
        { color: searchRegex },
      ];
    }

    const products = await Product.find(query)
      .sort({ stockQuantity: 1, updatedAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const products = await Product.find({ ownerId, isActive: true }).lean();

    let totalProductsCount = products.length;
    let totalPiecesInStock = 0;
    let totalCostValuation = 0;
    let totalRetailValuation = 0;
    let lowStockCount = 0;

    for (const p of products) {
      const qty = p.stockQuantity || 0;
      totalPiecesInStock += qty;
      totalCostValuation += qty * (p.costPrice || 0);
      totalRetailValuation += qty * (p.sellingPrice || 0);

      if (qty <= (p.lowStockThreshold || 3)) {
        lowStockCount += 1;
      }
    }

    const potentialProfit = Math.max(0, totalRetailValuation - totalCostValuation);

    res.status(200).json({
      success: true,
      summary: {
        totalProductsCount,
        totalPiecesInStock,
        totalCostValuation,
        totalRetailValuation,
        potentialProfit,
        lowStockCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { id } = req.params;

    const product = await Product.findOne({ _id: id, ownerId });
    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product was not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (
  req: Request<{ id: string }, {}, UpdateProductInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { id } = req.params;

    const product = await Product.findOne({ _id: id, ownerId });
    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product was not found.',
      });
      return;
    }

    const updates = req.body;
    if (updates.category && updates.category !== product.category) {
      product.category = updates.category;
      product.categoryLabel = getCategoryLabel(updates.category);
    }

    if (updates.name !== undefined) product.name = updates.name;
    if (updates.costPrice !== undefined) product.costPrice = updates.costPrice;
    if (updates.sellingPrice !== undefined) product.sellingPrice = updates.sellingPrice;
    if (updates.stockQuantity !== undefined) product.stockQuantity = updates.stockQuantity;
    if (updates.lowStockThreshold !== undefined)
      product.lowStockThreshold = updates.lowStockThreshold;
    if (updates.sizes !== undefined) product.sizes = updates.sizes;
    if (updates.color !== undefined) product.color = updates.color;
    if (updates.fabric !== undefined) product.fabric = updates.fabric;
    if (updates.description !== undefined) product.description = updates.description;
    if (updates.isActive !== undefined) product.isActive = updates.isActive;

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product details updated successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const adjustStock = async (
  req: Request<{ id: string }, {}, AdjustStockInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { id } = req.params;
    const { action, quantity, reason } = req.body;

    const product = await Product.findOne({ _id: id, ownerId });
    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product was not found.',
      });
      return;
    }

    let newQuantity = product.stockQuantity;
    if (action === 'increment') {
      newQuantity += quantity;
    } else if (action === 'decrement') {
      newQuantity = Math.max(0, product.stockQuantity - quantity);
    } else if (action === 'set') {
      newQuantity = Math.max(0, quantity);
    }

    product.stockQuantity = newQuantity;
    await product.save();

    const isLowStock = product.stockQuantity <= product.lowStockThreshold;

    res.status(200).json({
      success: true,
      message: `Stock updated to ${newQuantity} pieces (${action === 'increment' ? '+' : '-'}${quantity}: ${reason}).`,
      product,
      isLowStock,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { id } = req.params;

    const product = await Product.findOne({ _id: id, ownerId });
    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product was not found.',
      });
      return;
    }

    // Soft delete to protect sales history
    product.isActive = false;
    await product.save();

    res.status(200).json({
      success: true,
      message: `Product ${product.name} (${product.sku}) removed from inventory.`,
    });
  } catch (error) {
    next(error);
  }
};
