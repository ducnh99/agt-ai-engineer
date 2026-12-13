"use client";
import { useSyncExternalStore } from "react";
import catalog from "@/data/progress-catalog.json";
import { validateBackup } from "./backup.mjs";
const practiceCatalog = Object.fromEntries(catalog.projects.map(project => [project.id, project.milestoneIds]));
const KEY = "ai-engineer-progress-v1";
const ids = catalog.lessonIds;
const empty = { version: 1, completed: {}, notes: {}, lastLesson: null };
const server = { data: empty, ready: false, error: false };
let snapshot = server;
const listeners = new Set();
export function validBackup(value) {
  return validateBackup(value, ids, practiceCatalog);
}
function read() {
  try {
    const raw = localStorage.getItem(KEY);
    const value = raw
      ? JSON.parse(raw)
      : {
          version: 1,
          completed: JSON.parse(
            localStorage.getItem("ai_roadmap_completed_v1") || "{}",
          ),
          notes: JSON.parse(
            localStorage.getItem("ai_roadmap_notes_v1") || "{}",
          ),
        };
    return { data: validBackup(value) || empty, ready: true, error: false };
  } catch {
    return { data: empty, ready: true, error: true };
  }
}
function notify() {
  listeners.forEach((fn) => fn());
}
function getSnapshot() {
  if (snapshot === server) snapshot = read();
  return snapshot;
}
function subscribe(fn) {
  listeners.add(fn);
  const handler = (e) => {
    if (e.key === KEY || e.key === null) {
      snapshot = read();
      notify();
    }
  };
  window.addEventListener("storage", handler);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", handler);
  };
}
export function updateProgress(update) {
  const next =
    typeof update === "function" ? update(getSnapshot().data) : update;
  let error = false;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    error = true;
  }
  snapshot = { data: next, ready: true, error };
  notify();
}
export function useProgress() {
  return useSyncExternalStore(subscribe, getSnapshot, () => server);
}
