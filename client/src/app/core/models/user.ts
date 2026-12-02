export interface User {
  id: number;
  username: string;
  email?: string | null;
}

export interface UpdateProfileRequest {
  username: string;
  email: string;
  newPassword?: string;
}
