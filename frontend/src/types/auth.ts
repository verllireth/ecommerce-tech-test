export interface LoginDTO {
  email: string;
  password: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "CLIENT" | "ADMIN";
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
}