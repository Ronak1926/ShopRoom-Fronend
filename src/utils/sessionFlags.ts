/**
 * The names of the readable "signed in as account X" flag cookies (see utils/session.ts). They live here, apart
 * from the code that signs people in, so code that runs on every page can check them without pulling in the API
 * client.
 */
export const SESSION_FLAG = { customer: "token", shopkeeper: "shopkeeper_token" } as const;

export type SessionFlagRole = keyof typeof SESSION_FLAG;
