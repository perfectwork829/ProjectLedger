/** Freelancing marketplace / profile platforms — show marketplace-specific fields */
export const FREELANCER_PLATFORM_VALUES = [
  'upwork',
  'freelancer',
  'fiverr',
  'guru',
  'toptal',
  'linkedin',
  'other',
] as const;

export type FreelancerPlatformValue = (typeof FREELANCER_PLATFORM_VALUES)[number];

/** Email, messaging, dev tools — simplified form; hide marketplace-only fields */
export const GENERIC_ACCOUNT_PLATFORM_VALUES = [
  'gmail',
  'microsoft_teams',
  'telegram',
  'whatsapp',
  'discord',
  'outlook',
  'github',
  'dropbox',
  'general',
] as const;

export type GenericAccountPlatformValue = (typeof GENERIC_ACCOUNT_PLATFORM_VALUES)[number];

/**
 * AI training / expert networks from https://aitraining.jobs/
 * Slugs are stored on `freelancing_accounts.platform`.
 */
export const AI_PLATFORM_OPTIONS = [
  { value: 'afterquery', label: 'AfterQuery' },
  { value: 'alignerr', label: 'Alignerr' },
  { value: 'handshake_ai', label: 'Handshake AI' },
  { value: 'snorkel', label: 'Snorkel AI Expert Community' },
  { value: 'micro1', label: 'micro1' },
  { value: 'mercor', label: 'Mercor' },
  { value: 'outlier', label: 'Outlier (Scale AI)' },
  { value: 'invisible', label: 'Invisible' },
  { value: 'turing', label: 'Turing' },
  { value: 'surge_ai', label: 'Surge AI' },
  { value: 'scale_ai_hfc', label: 'Scale AI Human Frontier Collective' },
  { value: 'terac', label: 'Terac' },
  { value: 'mindrift', label: 'Mindrift' },
  { value: 'weekday', label: 'Weekday' },
  { value: 'superannotate', label: 'SuperAnnotate (SME)' },
  { value: 'aligned_labs', label: 'Aligned Labs' },
  { value: 'pasiflora_ai', label: 'Pasiflora AI' },
  { value: 'perle_labs', label: 'Perle Labs' },
  { value: 'edison_scientific', label: 'Edison Scientific' },
  { value: 'claru', label: 'Claru' },
  { value: 'fleet_ai', label: 'Fleet AI' },
  { value: 'elsevier_health', label: 'Elsevier Health' },
  { value: 'vetto', label: 'Vetto' },
  { value: 'welo_data', label: 'Welo Data' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'begun', label: 'Begun' },
  { value: 'datacurve', label: 'Datacurve (Shipd)' },
  { value: 'deccan_ai', label: 'Deccan AI (Soul AI)' },
  { value: 'evolutioniq', label: 'EvolutionIQ' },
  { value: 'headway', label: 'Headway' },
  { value: 'inworld_ai', label: 'Inworld AI' },
  { value: 'jazzx_ai', label: 'JazzX AI' },
  { value: 'limbic', label: 'Limbic' },
  { value: 'mistral_ai', label: 'Mistral AI' },
  { value: 'pareto_ai', label: 'Pareto AI' },
  { value: 'pointclickcare', label: 'PointClickCare' },
  { value: 'prime_intellect', label: 'Prime Intellect' },
  { value: 'rustlabs', label: 'rustLabs' },
  { value: 'vals_ai', label: 'Vals AI' },
  { value: 'rise_data_labs', label: 'Rise Data Labs' },
  { value: 'lifted_upwork', label: 'Lifted (Upwork)' },
  { value: 'xai', label: 'xAI' },
  { value: 'kastle', label: 'Kastle' },
  { value: 'anyone_ai', label: 'Anyone AI' },
  { value: 'cohere', label: 'Cohere' },
  { value: 'ixo', label: 'IXO' },
  { value: 'trellis', label: 'Trellis' },
  { value: 'volga_partners', label: 'Volga Partners' },
  { value: 'opentrain_ai', label: 'OpenTrain AI' },
  { value: 'hashlist', label: 'Hashlist' },
  { value: 'realtrain_ai', label: 'RealTrainAI' },
  { value: 'remoexperts', label: 'RemoExperts' },
  { value: 'dataannotation', label: 'DataAnnotation' },
  { value: 'applied_work', label: 'Applied Work' },
  { value: 'sovrano_ai', label: 'Sovrano AI' },
  { value: 'braintrust', label: 'Braintrust' },
  { value: 'babel_audio', label: 'Babel Audio' },
  { value: 'pila8', label: 'Pila8' },
  { value: 'datamundi', label: 'DATAmundi' },
  { value: 'transperfect_dataforce', label: 'TransPerfect DataForce' },
  { value: 'clickworker', label: 'Clickworker' },
  { value: 'diagnosus', label: 'DiagnosUs' },
  { value: 'hive_micro', label: 'Hive Micro' },
  { value: 'neevo', label: 'Neevo' },
  { value: 'publicai', label: 'PublicAI' },
  { value: 'remotasks', label: 'Remotasks' },
  { value: 'sahara_ai', label: 'Sahara AI' },
  { value: 'toloka', label: 'Toloka' },
  { value: 'twine_ai', label: 'Twine AI' },
  { value: 'uber_ai', label: 'Uber AI Solutions' },
  { value: 'shaip', label: 'Shaip' },
  { value: 'wirestock', label: 'Wirestock' },
  { value: 'appen', label: 'Appen' },
  { value: 'sigma_ai', label: 'Sigma AI' },
  { value: 'oneforma', label: 'OneForma' },
  { value: 'sama', label: 'Sama' },
  { value: 'telus_digital', label: 'TELUS Digital AI' },
  { value: 'imerit', label: 'iMerit' },
  { value: 'innodata', label: 'Innodata' },
  { value: 'rws_trainai', label: 'RWS TrainAI Community' },
  { value: 'prolific', label: 'Prolific' },
  { value: 'cleverx', label: 'CleverX' },
  { value: 'dscout', label: 'dscout' },
  { value: 'respondent', label: 'Respondent' },
  { value: 'user_interviews', label: 'User Interviews' },
  { value: 'ai_other', label: 'Other (AI platform)' },
] as const;

export type AiPlatformValue = (typeof AI_PLATFORM_OPTIONS)[number]['value'];

export const AI_PLATFORM_VALUES = AI_PLATFORM_OPTIONS.map((p) => p.value);

const AI_PLATFORM_COLORS = [
  'bg-fuchsia-600',
  'bg-violet-600',
  'bg-indigo-600',
  'bg-purple-600',
  'bg-pink-600',
  'bg-rose-600',
];

export type AccountPlatformDisplay = { label: string; color: string; icon: string };

const FREELANCER_AND_GENERIC_DISPLAY: Record<string, AccountPlatformDisplay> = {
  upwork: { label: 'Upwork', color: 'bg-emerald-500', icon: '💼' },
  freelancer: { label: 'Freelancer', color: 'bg-blue-500', icon: '🌐' },
  fiverr: { label: 'Fiverr', color: 'bg-emerald-600', icon: '🎯' },
  guru: { label: 'Guru', color: 'bg-indigo-500', icon: '🧑‍💻' },
  toptal: { label: 'Toptal', color: 'bg-violet-500', icon: '⭐' },
  linkedin: { label: 'LinkedIn', color: 'bg-blue-600', icon: '🔗' },
  other: { label: 'Other', color: 'bg-muted-foreground', icon: '📋' },
  gmail: { label: 'Gmail', color: 'bg-red-500', icon: '✉️' },
  outlook: { label: 'Outlook', color: 'bg-sky-600', icon: '📧' },
  microsoft_teams: { label: 'Microsoft Teams', color: 'bg-purple-600', icon: '👥' },
  telegram: { label: 'Telegram', color: 'bg-sky-500', icon: '✈️' },
  whatsapp: { label: 'WhatsApp', color: 'bg-green-600', icon: '💬' },
  discord: { label: 'Discord', color: 'bg-indigo-600', icon: '🎮' },
  github: { label: 'GitHub', color: 'bg-neutral-800', icon: '🐙' },
  dropbox: { label: 'Dropbox', color: 'bg-blue-700', icon: '📦' },
  general: { label: 'General', color: 'bg-slate-600', icon: '📌' },
};

function buildAiPlatformDisplay(): Record<string, AccountPlatformDisplay> {
  const out: Record<string, AccountPlatformDisplay> = {};
  AI_PLATFORM_OPTIONS.forEach((p, i) => {
    out[p.value] = {
      label: p.label,
      color: AI_PLATFORM_COLORS[i % AI_PLATFORM_COLORS.length],
      icon: '🤖',
    };
  });
  return out;
}

export const ACCOUNT_PLATFORM_DISPLAY: Record<string, AccountPlatformDisplay> = {
  ...FREELANCER_AND_GENERIC_DISPLAY,
  ...buildAiPlatformDisplay(),
};

export function isFreelancerPlatform(platform: string): boolean {
  return (FREELANCER_PLATFORM_VALUES as readonly string[]).includes(platform);
}

export function isGenericAccountPlatform(platform: string): boolean {
  return (GENERIC_ACCOUNT_PLATFORM_VALUES as readonly string[]).includes(platform);
}

export function isAiPlatform(platform: string): boolean {
  return (AI_PLATFORM_VALUES as readonly string[]).includes(platform);
}

/** Freelancer marketplaces and AI training platforms share identity fields. */
export function isProfileAccountPlatform(platform: string): boolean {
  return isFreelancerPlatform(platform) || isAiPlatform(platform);
}

export function isUnitedStatesCountry(country: string | null | undefined): boolean {
  const raw = (country || '').trim().toLowerCase();
  if (!raw) return false;
  return raw === 'united states' || raw === 'usa' || raw === 'us' || raw === 'united states of america';
}

export function maskSsn(ssn: string | null | undefined): string | null {
  const digits = String(ssn || '').replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length < 4) return '***';
  return `***-**-${digits.slice(-4)}`;
}

export function formatAccountCreatedOn(value: string | null | undefined): string | null {
  if (!value) return null;
  const ymd = value.includes('T') ? value.slice(0, 10) : value.slice(0, 10);
  const d = new Date(`${ymd}T12:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

export function parseScreenshotUrls(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((u): u is string => typeof u === 'string' && u.trim().length > 0);
  return [];
}

export function isLikelyImageUrl(url: string): boolean {
  const lower = url.toLowerCase().split('?')[0];
  return /\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(lower);
}
