import jwt from 'jsonwebtoken';

export function generateToken(userId: string, role: string) {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'secret');
  } catch {
    return null;
  }
}

export * from './rbac/rbac.service';
export * from './rbac/role-hierarchy';
export * from './rbac/permission-map';

