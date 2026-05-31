export interface Post {
  id: string;
  user_id: string;
  content: string;
  cashtags: string[];
  likes: number;
  created_at: string;
  profiles?: {
    username: string;
    avatar_url: string | null;
  };
}
