// Forma de un usuario tal como lo devuelve el backend (GET /users)
export type User = {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  position: string | null;
  department: string | null;
  phone: string | null;
  city: string | null;
  bio: string | null;
  hireDate: string | null;
  avatarUrl: string | null;
  cvUrl: string | null; 
};
