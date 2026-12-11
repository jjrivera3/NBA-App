/** A nickname: starts with a letter or digit; letters, digits, spaces, . ' ’ - after; 20 at most. The server checks the same. */
export const NICKNAME = /^[\p{L}\p{N}][\p{L}\p{N} .'’-]{0,19}$/u;

/** As typed, with the spaces tidied. */
export const cleanNickname = (s: string) => s.trim().replace(/\s+/g, " ");
