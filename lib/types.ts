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
