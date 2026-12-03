import { Role } from './project';

export interface Member {
  userId: number;
  username: string;
  role: Role;
}
