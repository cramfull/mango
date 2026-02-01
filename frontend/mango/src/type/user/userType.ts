export interface UserType {
  id: number;
  nickname: string;
  profileImage: string;
  description: string;
  role: string;
  balance?: number;
  phoneNumber?: string;
}
