export type PersonnelAccountSource = {
  id: string;
  role: string;
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  title?: string | null;
  overview?: string | null;
  skills?: string | null;
  main_skill_list?: string | null;
  country?: string | null;
  timezone?: string | null;
  birthday?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  resume_cv_url?: string | null;
  important_note?: string | null;
  profile_photo_url?: string | null;
  universities?: string | null;
  working_history?: string | null;
  email?: string | null;
  phone_number?: string | null;
  address?: string | null;
};

export type AccountUniversity = {
  name: string;
  course: string;
  level: string;
  graduate_date: string;
};

export type AccountWorkHistory = {
  title: string;
  company: string;
  overview: string;
  start_date: string;
  end_date: string;
};

export type AccountProjectHistory = {
  name: string;
  role: string;
  start_date: string;
  end_date: string;
  description: string;
};

export const EDUCATION_LEVEL_OPTIONS = [
  { value: 'diploma', label: 'Diploma' },
  { value: 'bachelor', label: 'Bachelor' },
  { value: 'master', label: 'Master' },
  { value: 'phd', label: 'PhD' },
  { value: 'other', label: 'Other' },
] as const;

export const LINKEDIN_CONNECTION_OPTIONS = [
  { value: 'connected', label: 'Connected' },
  { value: 'not_connected', label: 'Not connected' },
] as const;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

export function parseJsonArray(raw: unknown): unknown[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function parseAccountUniversities(raw: unknown): AccountUniversity[] {
  return parseJsonArray(raw).map((item) => {
    const row = asRecord(item) || {};
    return {
      name: String(row.name || ''),
      course: String(row.course || ''),
      level: String(row.level || ''),
      graduate_date: String(row.graduate_date || row.end_date || ''),
    };
  });
}

export function parseAccountWorkHistory(raw: unknown): AccountWorkHistory[] {
  return parseJsonArray(raw).map((item) => {
    const row = asRecord(item) || {};
    return {
      title: String(row.title || ''),
      company: String(row.company || ''),
      overview: String(row.overview || row.description || ''),
      start_date: String(row.start_date || ''),
      end_date: String(row.end_date || ''),
    };
  });
}

export function parseAccountProjectHistory(raw: unknown): AccountProjectHistory[] {
  return parseJsonArray(raw).map((item) => {
    const row = asRecord(item) || {};
    return {
      name: String(row.name || row.title || ''),
      role: String(row.role || ''),
      start_date: String(row.start_date || ''),
      end_date: String(row.end_date || ''),
      description: String(row.description || row.overview || ''),
    };
  });
}

export function universitiesFromPersonnel(raw: string | null | undefined): AccountUniversity[] {
  return parseAccountUniversities(raw);
}

export function workHistoryFromPersonnel(raw: string | null | undefined): AccountWorkHistory[] {
  return parseAccountWorkHistory(raw);
}

export const PERSONNEL_ACCOUNT_SELECT =
  'id, role, first_name, middle_name, last_name, title, overview, skills, main_skill_list, country, timezone, birthday, linkedin_url, github_url, resume_cv_url, important_note, profile_photo_url, universities, working_history, email, phone_number, address';

export const PERSONNEL_BROWSE_SELECT = 'id, role, first_name, middle_name, last_name, profile_photo_url';
