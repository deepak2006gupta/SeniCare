const PROFILE_KEY = "eldercare.profile";
const ASSESSMENTS_KEY = "eldercare.assessments";
const WORKSPACE_KEY = "eldercare.agentWorkspace";

export const defaultElder = {
  id: 1,
  name: "Deepak Gupta",
  age: 75,
  familyEmail: "family@example.com",
  emergencyContact: "+91 90000 00000",
};

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function loadElder() {
  return readJson(PROFILE_KEY, defaultElder);
}

export function saveElder(elder) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(elder));
}

export function loadAssessments() {
  return readJson(ASSESSMENTS_KEY, []);
}

export function saveAssessments(assessments) {
  localStorage.setItem(ASSESSMENTS_KEY, JSON.stringify(assessments.slice(0, 50)));
}

export function loadAgentWorkspace() {
  return readJson(WORKSPACE_KEY, {
    healthInput: null,
    healthResult: null,
    safetyInput: null,
    safetyResult: null,
  });
}

export function saveAgentWorkspace(workspace) {
  localStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));
}

export function resetStoredData() {
  localStorage.removeItem(PROFILE_KEY);
  localStorage.removeItem(ASSESSMENTS_KEY);
  localStorage.removeItem(WORKSPACE_KEY);
}
