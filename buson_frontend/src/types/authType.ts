export interface User {
  id: string;
  email: string;
}

export interface AuthContextType {
  user: User | null;
  login: (token: string, userData: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user_id: string;
}
