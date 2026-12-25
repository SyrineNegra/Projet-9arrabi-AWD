export interface AuthUser {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface AuthSession {
  id: string;
  name: string;
  email: string;
}
