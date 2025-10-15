export type AppRole = 'developer' | 'admin' | 'auditor' | 'user';
export type AppPermission = 'users.manage' | 'users.read' | 'system.config';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: AppRole;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: AppRole;
}