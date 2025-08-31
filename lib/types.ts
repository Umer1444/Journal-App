export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  awarded_at: string;
}

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  bio?: string;
  avatar_url?: string;
  email: string;
  created_at: string;
  updated_at: string;
  xp?: number;
  level?: number;
  badges?: Badge[];
}
