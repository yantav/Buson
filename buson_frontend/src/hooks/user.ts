import api from '@/hooks/api';
import type { UserPublic, UserUpdate } from '@/types/userType'; 


export async function getUser(): Promise<UserPublic> {
  const response = await api.get<UserPublic>('/users/me');
  return response.data;
}

export async function updateUser(userId: string, userData: UserUpdate): Promise<UserPublic> {
  const response = await api.put<UserPublic>(`/users/${userId}`, userData);
  return response.data;
}

export async function deleteUser(userId: string): Promise<{ message: string }> {
  const response = await api.delete<{ message: string }>(`/users/${userId}`);
  return response.data;
}
