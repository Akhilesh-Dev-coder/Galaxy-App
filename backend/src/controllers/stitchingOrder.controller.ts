import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { StitchingOrder, GarmentType, OrderStatus } from '../models/StitchingOrder.model';
import { Customer } from '../models/Customer.model';
import {
  CreateStitchingOrderInput,
  UpdateOrderStatusInput,
  RecordOrderPaymentInput,
  RescheduleOrderInput,
} from '../schemas/stitchingOrder.schema';

export const getGarmentLabel = (type: GarmentType): string => {
  switch (type) {
    case 'blouse':
      return 'Blouse Stitching';
    case 'churidar':
      return 'Churidar / Salwar';
    case 'custom_dress':
      return 'Custom Dress / Frock';
    case 'kurti':
      return 'Kurti Stitching';
    case 'alteration':
      return 'Alteration Service';
    default:
      return 'Tailoring Service';
  }
};

export const getFriendlyStatus = (status: OrderStatus): string => {
  switch (status) {
    case 'new_order':
      return 'New order received';
    case 'measurements_taken':
      return 'Measurements confirmed';
    case 'stitching_in_progress':
      return 'Stitching in progress';
    case 'ready_for_collection':
      return 'Ready for collection';
    case 'delivered':
      return 'Delivered';
  }
};

export const createStitchingOrder = async (
  req: Request<{}, {}, CreateStitchingOrderInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const {
      customerId,
      garmentType,
      quantity = 1,
      stitchingCharge,
      expectedDeliveryDate,
      fabricDetails,
      designNotes,
      advancePayment = 0,
      paymentMethod = 'cash',
      measurements,
    } = req.body;

    // Verify customer exists and belongs to this boutique
    const customer = await Customer.findOne({ _id: customerId, ownerId });
    if (!customer) {
      res.status(404).json({
        success: false,
        message: 'Customer not found. Please select an existing customer or add a new one.',
      });
      return;
    }

    // Automatically calculate financial totals
    const totalAmount = stitchingCharge * quantity;
    const remainingBalance = Math.max(0, totalAmount - advancePayment);
    const paymentStatus =
      remainingBalance === 0
        ? 'fully_paid'
        : advancePayment > 0
        ? 'partially_paid'
        : 'pending';

    // Generate human-friendly sequential order number (e.g. ORD-1001)
    const existingOrdersCount = await StitchingOrder.countDocuments({ ownerId });
    const orderNumber = `ORD-${1001 + existingOrdersCount}`;

    // Snapshot measurements: prefer provided measurements, fallback to customer saved measurements
    const finalMeasurements =
      measurements && Object.keys(measurements).length > 0
        ? measurements
        : (customer.measurements as any)?.[garmentType] || {};

    // Initial payment entry if advance received
    const paymentHistory = [];
    if (advancePayment > 0) {
      paymentHistory.push({
        amount: advancePayment,
        date: new Date(),
        method: paymentMethod,
        notes: 'Advance payment received on order booking',
      });
    }

    const order = await StitchingOrder.create({
      orderNumber,
      customerId: customer._id,
      customerName: customer.name,
      customerPhone: customer.phone,
      ownerId,
      garmentType,
      garmentLabel: getGarmentLabel(garmentType),
      quantity,
      stitchingCharge,
      totalAmount,
      fabricDetails: fabricDetails || '',
      designNotes: designNotes || '',
      measurements: finalMeasurements,
      expectedDeliveryDate: new Date(expectedDeliveryDate),
      status: 'new_order',
      advancePayment,
      remainingBalance,
      paymentStatus,
      paymentHistory,
    });

    // Update customer's lifetime stats & pending balance
    customer.totalOrdersCount += 1;
    customer.totalSpent += totalAmount;
    customer.pendingBalance += remainingBalance;
    await customer.save();

    res.status(201).json({
      success: true,
      message: `Order ${orderNumber} created successfully.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

export const getStitchingOrders = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { status, customerId, isOverdue, hasPendingPayment, search } = req.query;

    const query: any = { ownerId };

    if (status && typeof status === 'string') {
      query.status = status;
    }

    if (customerId && typeof customerId === 'string') {
      query.customerId = customerId;
    }

    if (hasPendingPayment === 'true') {
      query.remainingBalance = { $gt: 0 };
    }

    if (isOverdue === 'true') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      query.expectedDeliveryDate = { $lt: today };
      query.status = { $ne: 'delivered' };
    }

    if (search && typeof search === 'string' && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { customerName: searchRegex },
        { customerPhone: searchRegex },
        { orderNumber: searchRegex },
        { garmentLabel: searchRegex },
      ];
    }

    const orders = await StitchingOrder.find(query)
      .sort({ expectedDeliveryDate: 1, createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getStitchingSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [allActiveOrders, allOrdersToday] = await Promise.all([
      StitchingOrder.find({ ownerId, status: { $ne: 'delivered' } }).lean(),
      StitchingOrder.find({
        ownerId,
        'paymentHistory.date': { $gte: startOfToday, $lte: endOfToday },
      }).lean(),
    ]);

    // Calculate total money received today across all payments
    let stitchingIncomeToday = 0;
    for (const order of allOrdersToday) {
      for (const p of order.paymentHistory || []) {
        const pDate = new Date(p.date);
        if (pDate >= startOfToday && pDate <= endOfToday) {
          stitchingIncomeToday += p.amount;
        }
      }
    }

    let inProgressCount = 0;
    let readyForCollectionCount = 0;
    let pendingBalanceTotal = 0;
    let overdueCount = 0;

    for (const order of allActiveOrders) {
      if (
        order.status === 'stitching_in_progress' ||
        order.status === 'measurements_taken' ||
        order.status === 'new_order'
      ) {
        inProgressCount += 1;
      } else if (order.status === 'ready_for_collection') {
        readyForCollectionCount += 1;
      }

      pendingBalanceTotal += order.remainingBalance || 0;

      if (new Date(order.expectedDeliveryDate) < startOfToday) {
        overdueCount += 1;
      }
    }

    res.status(200).json({
      success: true,
      summary: {
        stitchingIncomeToday,
        inProgressCount,
        readyForCollectionCount,
        pendingBalanceTotal,
        overdueCount,
        activeOrdersCount: allActiveOrders.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getStitchingOrderById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { id } = req.params;

    const order = await StitchingOrder.findOne({ _id: id, ownerId });
    if (!order) {
      res.status(404).json({
        success: false,
        message: 'Order details were not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (
  req: Request<{ id: string }, {}, UpdateOrderStatusInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { id } = req.params;
    const { status } = req.body;

    const order = await StitchingOrder.findOne({ _id: id, ownerId });
    if (!order) {
      res.status(404).json({
        success: false,
        message: 'Order was not found.',
      });
      return;
    }

    order.status = status;
    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to: ${getFriendlyStatus(status)}`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

export const recordOrderPayment = async (
  req: Request<{ id: string }, {}, RecordOrderPaymentInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { id } = req.params;
    const { amount, paymentMethod = 'cash', notes, markDelivered } = req.body;

    const order = await StitchingOrder.findOne({ _id: id, ownerId });
    if (!order) {
      res.status(404).json({
        success: false,
        message: 'Order was not found.',
      });
      return;
    }

    if (amount > order.remainingBalance) {
      res.status(400).json({
        success: false,
        message: `The entered amount (₹${amount}) is greater than the remaining balance (₹${order.remainingBalance}).`,
      });
      return;
    }

    // Record payment
    order.paymentHistory.push({
      amount,
      date: new Date(),
      method: paymentMethod,
      notes: notes || 'Remaining payment collected',
    });

    order.remainingBalance = Math.max(0, order.remainingBalance - amount);
    order.paymentStatus = order.remainingBalance === 0 ? 'fully_paid' : 'partially_paid';

    if (markDelivered) {
      order.status = 'delivered';
      order.deliveredAt = new Date();
    }

    await order.save();

    // Deduct from customer's pending balance
    await Customer.updateOne(
      { _id: order.customerId, ownerId },
      { $inc: { pendingBalance: -amount } }
    );

    res.status(200).json({
      success: true,
      message: markDelivered
        ? `₹${amount} recorded and order marked as delivered!`
        : `Payment of ₹${amount} recorded successfully.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

export const rescheduleOrder = async (
  req: Request<{ id: string }, {}, RescheduleOrderInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user!.id);
    const { id } = req.params;
    const { expectedDeliveryDate, notes } = req.body;

    const order = await StitchingOrder.findOne({ _id: id, ownerId });
    if (!order) {
      res.status(404).json({
        success: false,
        message: 'Order was not found.',
      });
      return;
    }

    order.expectedDeliveryDate = new Date(expectedDeliveryDate);
    if (notes && notes.trim()) {
      order.designNotes = order.designNotes
        ? `${order.designNotes}\n[Rescheduled: ${notes.trim()}]`
        : `[Rescheduled: ${notes.trim()}]`;
    }
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Delivery date updated successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};
