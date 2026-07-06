// src/api/sessionAPI.js

const BASE = '/api';

function getToken() {
  return JSON.parse(localStorage.getItem('lumafit_user'))?.token;
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };
}

// ── Fetch all-time + weekly stats ──────────────────────────────────────────
export async function fetchStats() {
  const res = await fetch(`${BASE}/sessions/stats`, {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
  return data.stats;
}

// ── Fetch recent sessions ──────────────────────────────────────────────────
export async function fetchSessions() {
  const res = await fetch(`${BASE}/sessions`, {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
  return data.sessions;  // ← returns the array directly
}

// ── Fetch this week's goal ─────────────────────────────────────────────────
export async function fetchCurrentGoal() {
  const res = await fetch(`${BASE}/goals/weekly`, {  // ← fixed: was /goals/current
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
  return data.goal;  // ← fixed: returns data.goal not data
}

// ── Save a new goal ────────────────────────────────────────────────────────
export async function saveGoal(targetWorkouts) {
  const res = await fetch(`${BASE}/goals/weekly`, {  // ← fixed: was /goals/current
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ targetWorkouts }),  // ← fixed: your model uses targetWorkouts
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
  return data;
}

// ── Post a completed session ──────────────────────────────────────────────
export async function postSession(sessionData) {
  const res = await fetch(`${BASE}/sessions`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(sessionData),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
  return data.session;
}