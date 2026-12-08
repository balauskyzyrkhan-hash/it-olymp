// Helper for the topic catalogue files.
export const T = (grade, key, category, difficulty, title, desc, legacy = null, merge = []) =>
  ({ grade, key, category, difficulty, title, desc, legacy, merge });
