/**
 * Whether a value is the text of a database id.
 *
 * Check it before using what the browser sent as an id: a server action's
 * arguments can be anything, not only text.
 */
export const isId = (value) =>
  typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
