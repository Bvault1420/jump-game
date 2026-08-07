/** Shape of a game row from the Supabase `games` table. */
export interface Game {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  code: string;
  likes: number;
  created_at: string;
}

/** Game with social metadata for feed and profile. */
export interface GameFeedItem extends Game {
  creator_name: string;
  liked: boolean;
  comment_count: number;
}

/** Like row from the `likes` table. */
export interface Like {
  id: string;
  game_id: string;
  user_id: string;
  created_at: string;
}

/** Comment with author display name. */
export interface Comment {
  id: string;
  game_id: string;
  user_id: string;
  text: string;
  created_at: string;
  author_name: string;
}

/** Profile game row with stats for the profile page. */
export interface ProfileGame extends Game {
  comment_count: number;
}
