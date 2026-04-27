export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: 'admin';
  loginTime: number;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: string;
    email: string;
    username: string;
  };
}

export interface LoginError {
  message: string;
  statusCode?: number;
}