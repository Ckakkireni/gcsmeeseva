import raw from "./india-states-districts.json";

const normalized = raw.states.map((entry) => ({
  state: entry.state.toUpperCase(),
  districts: entry.districts.map((d) => d.toUpperCase()),
}));

export const INDIAN_STATES = normalized.map((s) => s.state).sort();

export function getDistrictsForState(state) {
  if (!state) return [];
  const found = normalized.find((s) => s.state === state.toUpperCase());
  return found ? [...found.districts].sort() : [];
}