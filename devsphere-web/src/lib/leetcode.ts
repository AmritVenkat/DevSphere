export type LeetCodeStats = {
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  totalSolved: number;
  contestRating: number | null;
};

export class LeetCodeError extends Error {
  constructor(
    message: string,
    public reason: "not_found" | "network" | "invalid",
  ) {
    super(message);
  }
}

const cache = new Map<string, { expiresAt: number; data: LeetCodeStats }>();
const TTL = 1000 * 60 * 5;

export async function fetchLeetCodeStats(username: string): Promise<LeetCodeStats> {
  const key = username.trim().toLowerCase();
  if (!key) throw new LeetCodeError("No LeetCode username configured.", "invalid");
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const query = `
    query userStats($username: String!) {
      matchedUser(username: $username) {
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
      }
      userContestRanking(username: $username) {
        rating
      }
    }
  `;

  try {
    const response = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { username } }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    if (payload.errors?.length) throw new LeetCodeError("LeetCode username not found.", "not_found");
    const user = payload.data?.matchedUser;
    if (!user) throw new LeetCodeError("LeetCode username not found.", "not_found");

    const counts = { Easy: 0, Medium: 0, Hard: 0, All: 0 };
    for (const item of user.submitStatsGlobal.acSubmissionNum) counts[item.difficulty as keyof typeof counts] = item.count;
    const rating = payload.data?.userContestRanking?.rating;
    const data = {
      easySolved: counts.Easy,
      mediumSolved: counts.Medium,
      hardSolved: counts.Hard,
      totalSolved: counts.All,
      contestRating: typeof rating === "number" ? Math.round(rating * 100) / 100 : null,
    };
    cache.set(key, { expiresAt: Date.now() + TTL, data });
    return data;
  } catch (error) {
    if (error instanceof LeetCodeError) throw error;
    throw new LeetCodeError("Could not reach LeetCode right now.", "network");
  }
}
