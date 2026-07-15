import { Role } from './role.enum';

// Test-task requirement: 3 pre-defined users, no real user store needed.
// Passwords are plaintext here ONLY because this is a scoped test task with
// hardcoded accounts. In a real system these would be hashed (bcrypt) and
// stored in a users table.
export interface StaticUser {
  userId: number;
  username: string;
  password: string;
  role: Role;
}

export const STATIC_USERS: StaticUser[] = [
  { userId: 1, username: 'admin', password: 'admin123', role: Role.ADMIN },
  { userId: 2, username: 'normal', password: 'normal123', role: Role.NORMAL },
  {
    userId: 3,
    username: 'limited',
    password: 'limited123',
    role: Role.LIMITED,
  },
];
