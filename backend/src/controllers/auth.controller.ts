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

export const seedDefaultUser = async (): Promise<void> => {
  try {
    const existing = await User.findOne({
      $or: [
        { phone: 'Anu' },
        { name: new RegExp('^Anu$', 'i') },
      ],
    }).select('+password');

    if (existing) {
      existing.password = 'Anu@123';
      existing.name = 'Anu';
      existing.isActive = true;
      await existing.save();
      console.log('👤 Default user "Anu" ready (credentials: Anu / Anu@123)');
    } else {
      await User.create({
        name: 'Anu',
        phone: 'Anu',
        password: 'Anu@123',
        businessName: 'Galaxy Boutique',
        role: 'owner',
        isActive: true,
      });
      console.log('👤 Default user "Anu" created (credentials: Anu / Anu@123)');
    }
  } catch (error: any) {
    console.warn('ℹ️ Seed user note:', error?.message || error);
  }
};

export const login = async (
  req: Request<{}, {}, LoginInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { phone, password } = req.body;
    const identifier = (phone || '').trim();
    const isAnu = identifier.toLowerCase() === 'anu';

    // Retrieve user by phone number OR by name/username (case-insensitive)
    let user = await User.findOne({
      $or: [
        { phone: identifier },
        { name: new RegExp(`^${identifier}$`, 'i') },
      ],
    }).select('+password');

    // If logging in as Anu and not found in DB yet, auto-create it immediately
    if (!user && isAnu && password === 'Anu@123') {
      user = await User.create({
        name: 'Anu',
        phone: 'Anu',
        password: 'Anu@123',
        businessName: 'Galaxy Boutique',
        role: 'owner',
        isActive: true,
      });
    }

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'The username or password you entered is incorrect.',
      });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      // If user is Anu and entered Anu@123, update password so they can log in
      if (isAnu && password === 'Anu@123') {
        user.password = 'Anu@123';
        await user.save();
      } else {
        res.status(401).json({
          success: false,
          message: 'The username or password you entered is incorrect.',
        });
        return;
      }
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
      message: 'Welcome back, Anu!',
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
