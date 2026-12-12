/** Reject unsupported formats before replacing any user data. Only known lesson IDs survive. */
import { validatePractice } from './learning.mjs';

export function validateBackup(value, ids, practiceCatalog = {}) {
  const isRecord = (value) =>
    value !== null && typeof value === "object" && !Array.isArray(value);
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !isRecord(value.completed) ||
    !isRecord(value.notes)
  )
    return null;
  const completed = {},
    notes = {};
  for (const id of ids) {
    if (Object.hasOwn(value.completed, id) && value.completed[id] === true)
      completed[id] = true;
    if (Object.hasOwn(value.notes, id) && typeof value.notes[id] === "string")
      notes[id] = value.notes[id].slice(0, 20000);
  }
  return {
    version: 1,
    completed,
    notes,
    lastLesson: ids.includes(value.lastLesson) ? value.lastLesson : null,
    ...(Object.hasOwn(value, 'practice') ? { practice: validatePractice(value.practice, practiceCatalog) || {} } : {}),
  };
}

// Reset learning status while retaining personal notes and backup format version.
export function resetCompletion(state) {
  return { ...state, completed: {}, lastLesson: null };
}
