import { Request, Response, NextFunction } from 'express';
import { Customer } from '../models/Customer.model';
import {
  CreateCustomerInput,
  UpdateCustomerInput,
  UpdateMeasurementsInput,
} from '../schemas/customer.schema';

export const createCustomer = async (
  req: Request<{}, {}, CreateCustomerInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = req.user!.id;
    const { name, phone, address, notes, measurements } = req.body;

    // Check if customer with this phone number already exists for this boutique
    const existing = await Customer.findOne({ ownerId, phone });
    if (existing) {
      res.status(409).json({
        success: false,
        message: 'A customer with this phone number is already saved in your records.',
        existingCustomerId: existing._id,
      });
      return;
    }

    const customer = await Customer.create({
      name,
      phone,
      address: address || '',
      notes: notes || '',
      ownerId,
      measurements: measurements || {},
    });

    res.status(201).json({
      success: true,
      message: 'Customer saved successfully.',
      customer,
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = req.user!.id;
    const { search, limit = '50', page = '1' } = req.query;

    const query: any = { ownerId };

    if (search && typeof search === 'string' && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: searchRegex }, { phone: searchRegex }];
    }

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 50;
    const skip = (pageNum - 1) * limitNum;

    const [customers, total] = await Promise.all([
      Customer.find(query)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Customer.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      customers,
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = req.user!.id;
    const { id } = req.params;

    const customer = await Customer.findOne({ _id: id, ownerId });
    if (!customer) {
      res.status(404).json({
        success: false,
        message: 'Customer profile was not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      customer,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (
  req: Request<{ id: string }, {}, UpdateCustomerInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = req.user!.id;
    const { id } = req.params;
    const updates = req.body;

    // Check duplicate phone if updating phone
    if (updates.phone) {
      const duplicate = await Customer.findOne({
        ownerId,
        phone: updates.phone,
        _id: { $ne: id },
      });

      if (duplicate) {
        res.status(409).json({
          success: false,
          message: 'Another customer is already registered with this phone number.',
        });
        return;
      }
    }

    const customer = await Customer.findOneAndUpdate(
      { _id: id, ownerId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!customer) {
      res.status(404).json({
        success: false,
        message: 'Customer profile was not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Customer details updated successfully.',
      customer,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMeasurements = async (
  req: Request<{ id: string }, {}, UpdateMeasurementsInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ownerId = req.user!.id;
    const { id } = req.params;
    const { blouse, churidar, generalNotes } = req.body;

    const customer = await Customer.findOne({ _id: id, ownerId });
    if (!customer) {
      res.status(404).json({
        success: false,
        message: 'Customer profile was not found.',
      });
      return;
    }

    if (!customer.measurements) {
      customer.measurements = {};
    }

    if (blouse !== undefined) {
      customer.measurements.blouse = {
        ...customer.measurements.blouse,
        ...blouse,
      };
    }

    if (churidar !== undefined) {
      customer.measurements.churidar = {
        ...customer.measurements.churidar,
        ...churidar,
      };
    }

    if (generalNotes !== undefined) {
      customer.measurements.generalNotes = generalNotes;
    }

    customer.measurements.updatedAt = new Date();
    customer.markModified('measurements');
    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Measurements saved successfully.',
      measurements: customer.measurements,
    });
  } catch (error) {
    next(error);
  }
};
