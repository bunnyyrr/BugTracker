import { Role } from './project';

export interface Member {
  userId: number;
  username: string;
  role: Role;
}

export interface AddMemberRequest {
  username: string;
  role: Role;
}

export interface ChangeRoleRequest {
  role: Role;
}
