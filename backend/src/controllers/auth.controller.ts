import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.model';
import { signToken } from '../utils/jwt.util';
import { RegisterInput, LoginInput } from '../schemas/auth.schema';

export const register = async (
  req: Request<{}, {}, RegisterInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, phone, password, businessName } = req.body;

    // Check if phone number is already registered
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'An account with this phone number already exists. Please sign in instead.',
      });
      return;
    }

    // Create user
    const user = await User.create({
      name,
      phone,
      password,
      businessName,
      role: 'owner',
    });

    // Generate JWT
    const token = signToken({
      id: user._id.toString(),
      phone: user.phone,
      role: user.role,
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        businessName: user.businessName,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request<{}, {}, LoginInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { phone, password } = req.body;

    // Retrieve user including the password field
    const user = await User.findOne({ phone }).select('+password');

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'The phone number or password you entered is incorrect.',
      });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'The phone number or password you entered is incorrect.',
      });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Your account is currently deactivated. Please contact support.',
      });
      return;
    }

    // Generate JWT
    const token = signToken({
      id: user._id.toString(),
      phone: user.phone,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: 'Welcome back!',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        businessName: user.businessName,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Please sign in to continue.',
      });
      return;
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        businessName: user.businessName,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
