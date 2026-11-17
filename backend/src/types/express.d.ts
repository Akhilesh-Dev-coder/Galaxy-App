export interface AuthUserPayload {
  id: string;
  phone: string;
  role: 'owner' | 'staff';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
    }
  }
}
