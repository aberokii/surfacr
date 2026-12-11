/**
 * The buyer's own API key is missing, rejected or out of credit. The message
 * is written for the buyer, never contains the key, and is shown and stored
 * as is. Autopilot counts it as a failed run; a missing key pauses it.
 */
export class SurfacrKeyProblem extends Error {
  constructor(
    message: string,
    public readonly missing = false,
  ) {
    super(message);
    this.name = "SurfacrKeyProblem";
  }
}

/**
 * For a button the buyer pressed: a key problem comes back as a value they
 * can read, because the client only receives bare error codes.
 */
export async function keyProblemAsValue<T>(
  run: () => Promise<T>,
): Promise<T | { problem: string }> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof SurfacrKeyProblem) return { problem: error.message };
    throw error;
  }
}
