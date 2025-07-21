import type { ListSessionResponse } from "@/features/chat/api/list-sessions";

/**
 * Generates an incremental session name based on existing sessions in the workspace
 *
 * @param baseName - The base name for the session (e.g., "New Session")
 * @param existingSessions - Array of existing sessions in the workspace
 * @returns - The incremented session name (e.g., "New Session", "New Session 2", etc.)
 */
export function generateIncrementalSessionName(
  baseName: string,
  existingSessions: ListSessionResponse[]
): string {
  // Get all session titles that start with the base name
  const matchingTitles = existingSessions
    .map((session) => session.title)
    .filter((title) => title === baseName || title.startsWith(`${baseName} `));

  // If no matching titles, return the base name
  if (matchingTitles.length === 0) {
    return baseName;
  }

  // Find the highest increment number
  let maxIncrement = 1; // Start at 1 since the first one is just the base name

  matchingTitles.forEach((title) => {
    if (title === baseName) {
      // This counts as increment 1
      maxIncrement = Math.max(maxIncrement, 1);
    } else {
      // Extract the number from titles like "New Session 2", "New Session 3", etc.
      const match = title.match(
        new RegExp(
          `^${baseName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} (\\d+)$`
        )
      );
      if (match) {
        const increment = parseInt(match[1], 10);
        maxIncrement = Math.max(maxIncrement, increment);
      }
    }
  });

  // Return the next increment
  const nextIncrement = maxIncrement + 1;
  return nextIncrement === 2 ? `${baseName} 2` : `${baseName} ${nextIncrement}`;
}

/**
 * Checks if a session name needs to be incremented when renaming and returns the adjusted name
 *
 * @param newName - The desired new name for the session
 * @param existingSessions - Array of existing sessions in the workspace
 * @param currentSessionId - The ID of the session being renamed (to exclude it from conflict check)
 * @returns - The final name to use (incremented if necessary)
 */
export function adjustSessionNameForRename(
  newName: string,
  existingSessions: ListSessionResponse[],
  currentSessionId: string
): string {
  // Filter out the current session from the check
  const otherSessions = existingSessions.filter(
    (session) => session.id !== currentSessionId
  );

  return generateIncrementalSessionName(newName, otherSessions);
}
