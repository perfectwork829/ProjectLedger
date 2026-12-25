import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Plus, Pencil, Trash2, ExternalLink, Eye, EyeOff, ChevronRight, ArrowLeft,
  Award, Star, Clock, Briefcase, GraduationCap, Trophy, MessageSquare,
  Image, FolderKanban, MapPin, Shield, CreditCard, Mail, Phone, Copy,
  CheckCircle, XCircle, Github, Linkedin, Wallet, Users,
} from 'lucide-react';
import FileUpload from '@/components/FileUpload';
import PhoneInput from '@/components/PhoneInput';
import ImageGalleryUpload from '@/components/ImageGalleryUpload';
import { useToast } from '@/hooks/use-toast';
import {
  ACCOUNT_PLATFORM_DISPLAY,
  AI_PLATFORM_OPTIONS,
  formatAccountCreatedOn,
  isAiPlatform,
  isFreelancerPlatform,
  isProfileAccountPlatform,
  isUnitedStatesCountry,
  maskSsn,
  parseScreenshotUrls,
  isLikelyImageUrl,
} from '@/lib/accountPlatforms';
import { PAYMENT_PROVIDER_OPTIONS, paymentProviderLabel } from '@/lib/paymentAccounts';
import {
  emptyPaymentAccountForm,
  paymentAccountToForm,
  type PaymentAccount,
  type PaymentAccountFormState,
} from '@/lib/paymentAccountModel';
import { formatBirthday } from '@/lib/identityDocuments';
import { cn } from '@/lib/utils';
import ModuleSearchBar from '@/components/ModuleSearchBar';
import { CountrySelect } from '@/components/CountrySelect';
import { TimezoneSelect } from '@/components/TimezoneSelect';
import { canonicalCountryNameOrLegacy } from '@/lib/countries';
import { canonicalTimezoneOrLegacy, suggestedTimezoneForCountry } from '@/lib/timezones';
import { FREELANCING_ACCOUNT_SEARCH_COLUMNS } from '@/lib/supabaseSearch';
import { filterItemsBySearch } from '@/lib/clientSearch';
import { ImportantNoteCard } from '@/components/ImportantNoteCard';
import { ResumeDetailLayout } from '@/components/ResumeDetailLayout';
import { UniversityHistoryEditor, WorkHistoryEditor, ProjectHistoryEditor } from '@/components/AccountHistoryEditors';
import {
  LINKEDIN_CONNECTION_OPTIONS,
  PERSONNEL_ACCOUNT_SELECT,
  parseAccountProjectHistory,
  parseAccountUniversities,
  parseAccountWorkHistory,
  universitiesFromPersonnel,
  workHistoryFromPersonnel,
  type AccountProjectHistory,
  type AccountUniversity,
  type AccountWorkHistory,
  type PersonnelAccountSource,
} from '@/lib/accountPersonnel';
import {
  ACCOUNT_OWNER_ROLE_HINT,
  isAccountOwnerRole,
  personnelFullName,
  personnelRoleLabel,
} from '@/lib/personnelRoles';

function accountSaveErrorMessage(message: string): string {
  if (/account_photo_url|recovery_email|\bssn\b|account_created_on|personnel_id|first_name|universities_json|project_history_json/i.test(message)) {
    return `${message} Apply the latest account migrations in the Supabase SQL editor, then save again.`;
  }
  return message;
}

export interface FreelancingAccount {
  id: string;
  user_id: string;
  platform: string;
  username: string;
  profile_url: string | null;
  status: string;
  notes: string | null;
  profile_title: string | null;
  profile_overview: string | null;
  skills: string | null;
  portfolio_url: string | null;
  employment_history: string | null;
  achievements: string | null;
  certifications: string | null;
  badge_status: string | null;
  job_success_score: number | null;
  working_hours: string | null;
  recent_projects: string | null;
  reviews: string | null;
  secret_key: string | null;
  security_answer: string | null;
  connected_payment_type: string | null;
  profile_screenshot_url: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  connected_email: string | null;
  telephone: string | null;
  purchase_way: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  anydesk_id: string | null;
  anydesk_password: string | null;
  account_password: string | null;
  payment_account_id: string | null;
  verified_status: boolean | null;
  verified_date: string | null;
  timezone: string | null;
  uploaded_id_card_url: string | null;
  disabled_at: string | null;
  created_at: string;
  birthday: string | null;
  country: string | null;
  backup_codes: string | null;
  authenticator_enabled: boolean | null;
  screenshot_urls: string[] | null;
  account_photo_url: string | null;
  recovery_email: string | null;
  ssn: string | null;
  account_created_on: string | null;
  personnel_id: string | null;
  first_name: string | null;
  last_name: string | null;
  important_note: string | null;
  resume_url: string | null;
  linkedin_connection_status: string | null;
  universities_json: unknown;
  work_history_json: unknown;
  project_history_json: unknown;
}

const FREELANCING_PLATFORM_OPTIONS = [
  { value: 'upwork', label: 'Upwork' },
  { value: 'freelancer', label: 'Freelancer' },
  { value: 'fiverr', label: 'Fiverr' },
  { value: 'guru', label: 'Guru' },
  { value: 'toptal', label: 'Toptal' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'other', label: 'Other (marketplace)' },
];

const GENERIC_ACCOUNT_OPTIONS = [
  { value: 'gmail', label: 'Gmail' },
  { value: 'outlook', label: 'Outlook (email)' },
  { value: 'microsoft_teams', label: 'Microsoft Teams' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'discord', label: 'Discord' },
  { value: 'github', label: 'GitHub' },
  { value: 'dropbox', label: 'Dropbox' },
  { value: 'general', label: 'General (other)' },
];

const PLATFORMS = ACCOUNT_PLATFORM_DISPLAY;

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'good', label: 'Good' },
  { value: 'paused', label: 'Paused' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'disabled', label: 'Disabled' },
  { value: 'closed', label: 'Closed' },
];

const BADGE_OPTIONS = [
  { value: 'top_rated', label: 'Top Rated' },
  { value: 'top_rated_plus', label: 'Top Rated Plus' },
  { value: 'rising_talent', label: 'Rising Talent' },
  { value: 'expert_vetted', label: 'Expert-Vetted' },
  { value: 'none', label: 'None' },
];

const PAYMENT_TYPES = [
  { value: 'paypal', label: 'PayPal' },
  { value: 'wise', label: 'Wise' },
  { value: 'payoneer', label: 'Payoneer' },
  { value: 'stripe', label: 'Stripe' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'po', label: 'PO (Purchase Order)' },
  { value: 'other', label: 'Other' },
];

const PURCHASE_WAY_OPTIONS = [
  { value: 'broker', label: 'Broker' },
  { value: 'real_man', label: 'Real Man' },
  { value: 'self', label: 'Self-Created' },
  { value: 'other', label: 'Other' },
];

const BADGES: Record<string, string> = {
  top_rated: 'Top Rated',
  top_rated_plus: 'Top Rated Plus',
  rising_talent: 'Rising Talent',
  expert_vetted: 'Expert-Vetted',
};

const statusColor: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-800',
  good: 'bg-emerald-100 text-emerald-800',
  paused: 'bg-amber-100 text-amber-800',
  suspended: 'bg-red-100 text-red-800',
  disabled: 'bg-red-100 text-red-800',
  closed: 'bg-muted text-muted-foreground',
};

interface PaymentAccountOption {
  id: string;
  provider: string;
  label: string | null;
  account_identifier: string | null;
}

const emptyForm = {
  platform: '', username: '', profile_url: '', status: 'active', notes: '',
  profile_title: '', profile_overview: '', skills: '', portfolio_url: '',
  employment_history: '', achievements: '', certifications: '',
  badge_status: 'none', job_success_score: '', working_hours: '',
  recent_projects: '', reviews: '', secret_key: '', security_answer: '',
  connected_payment_type: '', profile_screenshot_url: '', github_url: '',
  linkedin_url: '', connected_email: '', telephone: '', purchase_way: '',
  address: '', city: '', state: '', zip: '', anydesk_id: '',
  anydesk_password: '', account_password: '', payment_account_id: '',
  verified_status: false, verified_date: '', timezone: '',
  uploaded_id_card_url: '', disabled_at: '',
  birthday: '', country: '', backup_codes: '', authenticator_enabled: false,
  screenshot_urls: [] as string[],
  account_photo_url: '', recovery_email: '', ssn: '', account_created_on: '',
  personnel_id: '', first_name: '', last_name: '', important_note: '',
  resume_url: '', linkedin_connection_status: '',
  universities: [] as AccountUniversity[],
  work_history: [] as AccountWorkHistory[],
  project_history: [] as AccountProjectHistory[],
};

type View = 'platforms' | 'list' | 'detail';

type AccountHub = 'categories' | 'freelancing' | 'ai' | 'workspace' | 'payment' | 'people';

type PaymentView = 'list' | 'detail';

type DeleteTarget =
  | { kind: 'freelancing'; id: string; label: string; navigateAfter?: () => void }
  | { kind: 'payment'; id: string; label: string; navigateAfter?: () => void };

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="flex gap-3 py-1">
      <span className="text-sm font-medium text-muted-foreground min-w-[140px]">{label}</span>
      <span className="text-sm text-foreground/80">{value}</span>
    </div>
  );
}

function DetailSection({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      </div>
      <div className="pl-6">{children}</div>
    </div>
  );
}

export default function AdminAccounts() {
  const { user } = useAuth();
  const { toast } = useToast();
  const copyText = async (text: string, kind?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: 'Copied', description: kind ? `${kind} copied to clipboard.` : 'Copied to clipboard.' });
    } catch {
      toast({ title: 'Copy failed', variant: 'destructive' });
    }
  };
  const location = useLocation();
  const [accounts, setAccounts] = useState<FreelancingAccount[]>([]);
  const [personnel, setPersonnel] = useState<PersonnelAccountSource[]>([]);
  const [paymentRecords, setPaymentRecords] = useState<PaymentAccount[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [personFilter, setPersonFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formTab, setFormTab] = useState('basic');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [showSecurityAnswer, setShowSecurityAnswer] = useState(false);
  const [showAccountPassword, setShowAccountPassword] = useState(false);
  const [showAnydeskPassword, setShowAnydeskPassword] = useState(false);
  const [showSsn, setShowSsn] = useState(false);

  const [accountHub, setAccountHub] = useState<AccountHub>('categories');
  const [view, setView] = useState<View>('platforms');
  const [listViewMode, setListViewMode] = useState<'card' | 'list' | 'line' | 'table'>('table');
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [paymentView, setPaymentView] = useState<PaymentView>('list');
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteTarget | null>(null);

  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentEditingId, setPaymentEditingId] = useState<string | null>(null);
  const [paymentForm, setPaymentForm] = useState<PaymentAccountFormState>(emptyPaymentAccountForm);
  const [paymentSaving, setPaymentSaving] = useState(false);

  const fetchAccounts = async () => {
    const [accountsRes, paymentsRes, personnelRes] = await Promise.all([
      supabase.from('freelancing_accounts').select('*').order('created_at', { ascending: false }),
      supabase.from('payment_accounts').select('*').order('provider'),
      supabase.from('personnel').select(PERSONNEL_ACCOUNT_SELECT).order('first_name'),
    ]);
    setPersonnel((personnelRes.data as PersonnelAccountSource[]) || []);
    if (personnelRes.error) {
      toast({ title: 'Error loading personnel', description: personnelRes.error.message, variant: 'destructive' });
    }
    if (accountsRes.error) {
      toast({ title: 'Error loading accounts', description: accountsRes.error.message, variant: 'destructive' });
    } else {
      setAccounts(accountsRes.data || []);
    }
    if (paymentsRes.error) {
      toast({ title: 'Error loading payment accounts', description: paymentsRes.error.message, variant: 'destructive' });
    } else {
      setPaymentRecords((paymentsRes.data as PaymentAccount[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    if (location.hash === '#payment') {
      setAccountHub('payment');
      setPaymentView('list');
      setSelectedPaymentId(null);
      setView('platforms');
      setSelectedPlatform(null);
      setSelectedAccountId(null);
    }
  }, [location.hash]);

  const paymentAccounts: PaymentAccountOption[] = useMemo(
    () =>
      paymentRecords.map((r) => ({
        id: r.id,
        provider: r.provider,
        label: r.label,
        account_identifier: r.account_identifier,
      })),
    [paymentRecords],
  );

  const paymentSearchFiltered = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    const searched = !q
      ? paymentRecords
      : paymentRecords.filter(
          (p) =>
            (p.label && p.label.toLowerCase().includes(q)) ||
            p.provider.toLowerCase().includes(q) ||
            (p.account_identifier && p.account_identifier.toLowerCase().includes(q)) ||
            (p.email && p.email.toLowerCase().includes(q)) ||
            (p.notes && p.notes.toLowerCase().includes(q)) ||
            (p.full_name && p.full_name.toLowerCase().includes(q)),
        );
    if (accountHub === 'people' && selectedPersonId === 'unassigned') {
      return searched.filter((p) => !p.personnel_id);
    }
    if (accountHub === 'people' && selectedPersonId) {
      return searched.filter((p) => p.personnel_id === selectedPersonId);
    }
    if (personFilter !== 'all') {
      return searched.filter((p) => (personFilter === 'unassigned' ? !p.personnel_id : p.personnel_id === personFilter));
    }
    return searched;
  }, [paymentRecords, searchInput, accountHub, selectedPersonId, personFilter]);

  const personById = (id: string | null | undefined) => personnel.find((p) => p.id === id) || null;
  const accountOwners = personnel.filter((p) => isAccountOwnerRole(p.role));
  const personLabel = (id: string | null | undefined) => {
    const person = personById(id);
    return person ? personnelFullName(person) : 'Unassigned';
  };
  const ownersForSelect = (currentId: string) => {
    if (!currentId || accountOwners.some((p) => p.id === currentId)) return accountOwners;
    const current = personById(currentId);
    return current ? [...accountOwners, current] : accountOwners;
  };

  const PersonFilterSelect = (
    <Select value={personFilter} onValueChange={setPersonFilter}>
      <SelectTrigger className="w-[220px]">
        <SelectValue placeholder="Filter by person" />
      </SelectTrigger>
      <SelectContent className="max-h-72">
        <SelectItem value="all">All people</SelectItem>
        <SelectItem value="unassigned">Unassigned</SelectItem>
        {accountOwners.map((p) => (
          <SelectItem key={p.id} value={p.id}>
            {personnelFullName(p)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const applyPersonnelToForm = (personId: string) => {
    const person = personById(personId);
    setForm((prev) => {
      if (!person) return { ...prev, personnel_id: personId };
      return {
        ...prev,
        personnel_id: person.id,
        first_name: person.first_name || '',
        last_name: person.last_name || '',
        profile_title: person.title || prev.profile_title,
        profile_overview: person.overview || prev.profile_overview,
        skills: person.skills || person.main_skill_list || prev.skills,
        country: person.country || prev.country,
        timezone: person.timezone || prev.timezone,
        birthday: person.birthday ? person.birthday.slice(0, 10) : prev.birthday,
        linkedin_url: person.linkedin_url || prev.linkedin_url,
        github_url: person.github_url || prev.github_url,
        resume_url: person.resume_cv_url || prev.resume_url,
        important_note: person.important_note || prev.important_note,
        account_photo_url: person.profile_photo_url || prev.account_photo_url,
        connected_email: person.email || prev.connected_email,
        telephone: person.phone_number || prev.telephone,
        address: person.address || prev.address,
        universities: universitiesFromPersonnel(person.universities),
        work_history: workHistoryFromPersonnel(person.working_history),
      };
    });
  };

  const openCreate = (platform?: string) => {
    setEditingId(null);
    const personId = selectedPersonId && selectedPersonId !== 'unassigned' ? selectedPersonId : '';
    setForm({ ...emptyForm, platform: platform || '', personnel_id: personId });
    if (personId) applyPersonnelToForm(personId);
    setShowSecret(false);
    setShowSecurityAnswer(false);
    setShowAccountPassword(false);
    setShowAnydeskPassword(false);
    setShowSsn(false);
    setFormTab('basic');
    setDialogOpen(true);
  };

  const openEdit = (acc: FreelancingAccount) => {
    setEditingId(acc.id);
    setForm({
      platform: acc.platform, username: acc.username,
      profile_url: acc.profile_url || '', status: acc.status,
      notes: acc.notes || '', profile_title: acc.profile_title || '',
      profile_overview: acc.profile_overview || '', skills: acc.skills || '',
      portfolio_url: acc.portfolio_url || '', employment_history: acc.employment_history || '',
      achievements: acc.achievements || '', certifications: acc.certifications || '',
      badge_status: acc.badge_status || 'none',
      job_success_score: acc.job_success_score?.toString() || '',
      working_hours: acc.working_hours || '', recent_projects: acc.recent_projects || '',
      reviews: acc.reviews || '', secret_key: acc.secret_key || '',
      security_answer: acc.security_answer || '',
      connected_payment_type: acc.connected_payment_type || '',
      profile_screenshot_url: acc.profile_screenshot_url || '',
      github_url: acc.github_url || '', linkedin_url: acc.linkedin_url || '',
      connected_email: acc.connected_email || '', telephone: acc.telephone || '',
      purchase_way: acc.purchase_way || '', address: acc.address || '',
      city: acc.city || '', state: acc.state || '', zip: acc.zip || '',
      anydesk_id: acc.anydesk_id || '', anydesk_password: acc.anydesk_password || '',
      account_password: acc.account_password || '',
      payment_account_id: acc.payment_account_id || '',
      verified_status: acc.verified_status || false,
      verified_date: acc.verified_date || '', timezone: canonicalTimezoneOrLegacy(acc.timezone || ''),
      uploaded_id_card_url: acc.uploaded_id_card_url || '',
      disabled_at: acc.disabled_at || '',
      birthday: acc.birthday ? (acc.birthday.includes('T') ? acc.birthday.slice(0, 10) : acc.birthday) : '',
      country: canonicalCountryNameOrLegacy(acc.country || ''),
      backup_codes: acc.backup_codes || '',
      authenticator_enabled: acc.authenticator_enabled || false,
      screenshot_urls: parseScreenshotUrls(acc.screenshot_urls),
      account_photo_url: acc.account_photo_url || '',
      recovery_email: acc.recovery_email || '',
      ssn: acc.ssn || '',
      account_created_on: acc.account_created_on ? acc.account_created_on.slice(0, 10) : '',
      personnel_id: acc.personnel_id || '',
      first_name: acc.first_name || '',
      last_name: acc.last_name || '',
      important_note: acc.important_note || '',
      resume_url: acc.resume_url || '',
      linkedin_connection_status: acc.linkedin_connection_status || '',
      universities: parseAccountUniversities(acc.universities_json),
      work_history: parseAccountWorkHistory(acc.work_history_json),
      project_history: parseAccountProjectHistory(acc.project_history_json),
    });
    setShowSecret(false); setShowSecurityAnswer(false);
    setShowAccountPassword(false); setShowAnydeskPassword(false); setShowSsn(false);
    setFormTab('basic');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.platform || !form.username) {
      toast({ title: 'Platform and username are required', variant: 'destructive' });
      return;
    }
    if (!form.personnel_id) {
      toast({ title: 'Person is required', description: 'Choose the personnel record this account belongs to.', variant: 'destructive' });
      return;
    }
    if (!isAccountOwnerRole(personById(form.personnel_id)?.role)) {
      toast({
        title: 'This person cannot own an account',
        description: `Accounts can only be created for ${ACCOUNT_OWNER_ROLE_HINT}.`,
        variant: 'destructive',
      });
      return;
    }
    setSaving(true);
    const payload = {
      platform: form.platform, username: form.username,
      profile_url: form.profile_url || null, status: form.status,
      notes: form.notes || null, profile_title: form.profile_title || null,
      profile_overview: form.profile_overview || null, skills: form.skills || null,
      portfolio_url: form.portfolio_url || null, employment_history: form.employment_history || null,
      achievements: form.achievements || null, certifications: form.certifications || null,
      badge_status: form.badge_status === 'none' ? null : form.badge_status,
      job_success_score: form.job_success_score ? parseInt(form.job_success_score) : null,
      working_hours: form.working_hours || null, recent_projects: form.recent_projects || null,
      reviews: form.reviews || null, secret_key: form.secret_key || null,
      security_answer: form.security_answer || null,
      connected_payment_type: form.connected_payment_type || null,
      profile_screenshot_url: form.profile_screenshot_url || null,
      github_url: form.github_url || null, linkedin_url: form.linkedin_url || null,
      connected_email: form.connected_email || null, telephone: form.telephone || null,
      purchase_way: form.purchase_way || null, address: form.address || null,
      city: form.city || null, state: form.state || null, zip: form.zip || null,
      anydesk_id: form.anydesk_id || null, anydesk_password: form.anydesk_password || null,
      account_password: form.account_password || null,
      payment_account_id: form.payment_account_id && form.payment_account_id !== 'none' ? form.payment_account_id : null,
      verified_status: form.verified_status || false,
      verified_date: form.verified_status && form.verified_date ? form.verified_date : null, timezone: form.timezone || null,
      uploaded_id_card_url: form.uploaded_id_card_url || null,
      disabled_at: form.status === 'disabled' ? (form.disabled_at || new Date().toISOString()) : null,
      birthday: form.birthday?.trim() ? form.birthday.trim() : null,
      country: form.country?.trim() ? form.country.trim() : null,
      backup_codes: form.backup_codes?.trim() ? form.backup_codes.trim() : null,
      authenticator_enabled: form.authenticator_enabled,
      screenshot_urls: (form.screenshot_urls as string[]).length > 0 ? (form.screenshot_urls as string[]) : null,
      account_photo_url: form.account_photo_url || null,
      recovery_email: form.recovery_email?.trim() ? form.recovery_email.trim() : null,
      ssn: (accountHub === 'freelancing' || accountHub === 'ai' || isProfileAccountPlatform(form.platform))
        && isUnitedStatesCountry(form.country)
        && form.ssn?.trim()
        ? form.ssn.trim()
        : null,
      account_created_on: form.account_created_on?.trim() ? form.account_created_on.trim() : null,
      personnel_id: form.personnel_id,
      first_name: form.first_name?.trim() || null,
      last_name: form.last_name?.trim() || null,
      important_note: form.important_note?.trim() || null,
      resume_url: form.resume_url?.trim() || null,
      linkedin_connection_status: form.linkedin_connection_status || null,
      universities_json: form.universities,
      work_history_json: form.work_history,
      project_history_json: form.project_history,
      user_id: user!.id, updated_at: new Date().toISOString(),
    };

    if (editingId) {
      const { error } = await supabase.from('freelancing_accounts').update(payload).eq('id', editingId);
      if (error) {
        toast({ title: 'Update failed', description: accountSaveErrorMessage(error.message), variant: 'destructive' });
        setSaving(false);
        return;
      }
      toast({ title: 'Account updated' });
    } else {
      const { error } = await supabase.from('freelancing_accounts').insert(payload);
      if (error) {
        toast({ title: 'Create failed', description: accountSaveErrorMessage(error.message), variant: 'destructive' });
        setSaving(false);
        return;
      }
      toast({ title: 'Account created' });
    }
    setSaving(false);
    setDialogOpen(false);
    fetchAccounts();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('freelancing_accounts').delete().eq('id', id);
    if (error) toast({ title: 'Delete failed', description: error.message, variant: 'destructive' });
    else {
      toast({ title: 'Account deleted' });
      fetchAccounts();
    }
  };

  const handleDeletePayment = async (id: string) => {
    const { error } = await supabase.from('payment_accounts').delete().eq('id', id);
    if (error) toast({ title: 'Delete failed', description: error.message, variant: 'destructive' });
    else {
      toast({ title: 'Payment account deleted' });
      fetchAccounts();
    }
  };

  const executeDeleteAccount = async () => {
    if (!deleteConfirm) return;
    const { kind, id, navigateAfter } = deleteConfirm;
    setDeleteConfirm(null);
    if (kind === 'freelancing') await handleDelete(id);
    else await handleDeletePayment(id);
    navigateAfter?.();
  };

  const openPaymentCreate = () => {
    setPaymentEditingId(null);
    const next = emptyPaymentAccountForm();
    if (selectedPersonId && selectedPersonId !== 'unassigned') {
      const person = personById(selectedPersonId);
      next.personnel_id = selectedPersonId;
      if (person) next.full_name = personnelFullName(person);
    }
    setPaymentForm(next);
    setPaymentDialogOpen(true);
  };

  const openPaymentEdit = (row: PaymentAccount) => {
    setPaymentEditingId(row.id);
    setPaymentForm(paymentAccountToForm(row));
    setPaymentDialogOpen(true);
  };

  const handlePaymentSave = async () => {
    if (!paymentForm.provider || !paymentForm.label) {
      toast({ title: 'Provider and label are required', variant: 'destructive' });
      return;
    }
    if (!paymentForm.personnel_id) {
      toast({ title: 'Person is required', description: 'Choose the personnel record this payment account belongs to.', variant: 'destructive' });
      return;
    }
    if (!isAccountOwnerRole(personById(paymentForm.personnel_id)?.role)) {
      toast({
        title: 'This person cannot own an account',
        description: `Accounts can only be created for ${ACCOUNT_OWNER_ROLE_HINT}.`,
        variant: 'destructive',
      });
      return;
    }
    setPaymentSaving(true);

    let disabled_at: string | null = null;
    if (paymentForm.status === 'disabled') {
      if (paymentEditingId) {
        const prev = paymentRecords.find((a) => a.id === paymentEditingId);
        disabled_at = prev?.disabled_at ?? new Date().toISOString();
      } else {
        disabled_at = new Date().toISOString();
      }
    }

    let verified_at: string | null = null;
    if (paymentForm.verified) {
      verified_at = paymentForm.verified_at
        ? new Date(`${paymentForm.verified_at}T12:00:00`).toISOString()
        : new Date().toISOString();
    }

    const payload = {
      provider: paymentForm.provider,
      label: paymentForm.label,
      account_identifier: paymentForm.account_identifier || null,
      is_default: paymentForm.is_default,
      status: paymentForm.status,
      notes: paymentForm.notes || null,
      email: paymentForm.email || null,
      full_name: paymentForm.full_name || null,
      payment_details: paymentForm.payment_details || null,
      verified: paymentForm.verified,
      verified_at,
      backup_info: paymentForm.backup_info || null,
      address: paymentForm.address || null,
      city: paymentForm.city || null,
      state: paymentForm.state || null,
      zip: paymentForm.zip || null,
      id_card_drive_url: paymentForm.id_card_drive_url || null,
      connected_phone: paymentForm.connected_phone || null,
      purchase_way: paymentForm.purchase_way || null,
      credentials_note: paymentForm.credentials_note || null,
      account_created_on: paymentForm.account_created_on?.trim() ? paymentForm.account_created_on.trim() : null,
      personnel_id: paymentForm.personnel_id,
      disabled_at,
      user_id: user!.id,
      updated_at: new Date().toISOString(),
    };

    if (paymentEditingId) {
      const { error } = await supabase.from('payment_accounts').update(payload).eq('id', paymentEditingId);
      if (error) {
        toast({ title: 'Update failed', description: accountSaveErrorMessage(error.message), variant: 'destructive' });
        setPaymentSaving(false);
        return;
      }
      toast({ title: 'Payment account updated' });
    } else {
      const { error } = await supabase.from('payment_accounts').insert(payload);
      if (error) {
        toast({ title: 'Create failed', description: accountSaveErrorMessage(error.message), variant: 'destructive' });
        setPaymentSaving(false);
        return;
      }
      toast({ title: 'Payment account created' });
    }
    setPaymentSaving(false);
    setPaymentDialogOpen(false);
    fetchAccounts();
  };

  const set = (key: string, value: string | boolean | string[]) => setForm(prev => ({ ...prev, [key]: value }));

  const searchFiltered = useMemo(
    () => filterItemsBySearch(accounts, searchInput, FREELANCING_ACCOUNT_SEARCH_COLUMNS),
    [accounts, searchInput],
  );

  const accountsInCategory = useMemo(() => {
    if (accountHub === 'freelancing') return searchFiltered.filter((a) => isFreelancerPlatform(a.platform));
    if (accountHub === 'ai') return searchFiltered.filter((a) => isAiPlatform(a.platform));
    if (accountHub === 'workspace') {
      return searchFiltered.filter((a) => !isFreelancerPlatform(a.platform) && !isAiPlatform(a.platform));
    }
    if (accountHub === 'people' && selectedPersonId === 'unassigned') {
      return searchFiltered.filter((a) => !a.personnel_id);
    }
    if (accountHub === 'people' && selectedPersonId) {
      return searchFiltered.filter((a) => a.personnel_id === selectedPersonId);
    }
    return [];
  }, [searchFiltered, accountHub, selectedPersonId]);

  const displayAccounts = useMemo(() => {
    let rows = accountsInCategory;
    if (personFilter !== 'all') rows = rows.filter((a) => (personFilter === 'unassigned' ? !a.personnel_id : a.personnel_id === personFilter));
    if (view === 'list' && selectedPlatform) {
      return rows.filter((a) => a.platform === selectedPlatform);
    }
    return rows;
  }, [accountsInCategory, view, selectedPlatform, personFilter]);

  if (loading) {
    return <div className="flex items-center justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  // Group accounts by platform (after client-side keyword + list filter)
  const grouped = displayAccounts.reduce<Record<string, FreelancingAccount[]>>((acc, item) => {
    const key = item.platform;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const platformList = Object.entries(grouped).map(([platform, accs]) => ({
    platform,
    info: PLATFORMS[platform] || PLATFORMS.other,
    count: accs.length,
    activeCount: accs.filter(a => a.status === 'active' || a.status === 'good').length,
  }));

  const filteredAccounts = selectedPlatform ? grouped[selectedPlatform] || [] : [];
  const selectedAccount = selectedAccountId ? accounts.find(a => a.id === selectedAccountId) : null;
  const linkedPayment = selectedAccount?.payment_account_id
    ? paymentAccounts.find((p) => p.id === selectedAccount.payment_account_id) || null
    : null;

  const goToCategories = () => {
    setAccountHub('categories');
    setView('platforms');
    setSelectedPlatform(null);
    setSelectedAccountId(null);
    setPaymentView('list');
    setSelectedPaymentId(null);
    setSelectedPersonId(null);
    setPersonFilter('all');
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const enterPeopleHub = () => {
    setAccountHub('people');
    setView('platforms');
    setSelectedPlatform(null);
    setSelectedAccountId(null);
    setSelectedPersonId(null);
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  const enterFreelancingHub = () => {
    setAccountHub('freelancing');
    setView('platforms');
    setSelectedPlatform(null);
    setSelectedAccountId(null);
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  const enterAiHub = () => {
    setAccountHub('ai');
    setView('platforms');
    setSelectedPlatform(null);
    setSelectedAccountId(null);
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  const enterWorkspaceHub = () => {
    setAccountHub('workspace');
    setView('platforms');
    setSelectedPlatform(null);
    setSelectedAccountId(null);
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  const enterPaymentHub = () => {
    setAccountHub('payment');
    setPaymentView('list');
    setSelectedPaymentId(null);
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  const goToPlatforms = () => {
    setView('platforms');
    setSelectedPlatform(null);
    setSelectedAccountId(null);
  };
  const goToPeopleList = () => {
    setSelectedPersonId(null);
    setView('platforms');
    setSelectedPlatform(null);
    setSelectedAccountId(null);
  };
  const goToList = (platform: string) => {
    setView('list');
    setSelectedPlatform(platform);
    setSelectedAccountId(null);
    setListViewMode('table');
  };
  const goToDetail = (id: string) => {
    setView('detail');
    setSelectedAccountId(id);
  };

  const goToPaymentDetail = (id: string) => {
    setPaymentView('detail');
    setSelectedPaymentId(id);
  };

  const platformLabel = selectedPlatform ? (PLATFORMS[selectedPlatform] || PLATFORMS.other).label : '';

  const searchPlaceholder =
    accountHub === 'payment'
      ? 'Search payment accounts by label, provider, email, identifier…'
      : view === 'list' && selectedPlatform
        ? `Search ${(PLATFORMS[selectedPlatform] || PLATFORMS.other).label} accounts…`
        : 'Search accounts by keyword (name, email, platform, notes…)';

  const selectedPayment = selectedPaymentId ? paymentRecords.find((p) => p.id === selectedPaymentId) : null;

  const setPay = (key: keyof PaymentAccountFormState, value: string | boolean) =>
    setPaymentForm((prev) => ({ ...prev, [key]: value }));

  const freelancerMode = isFreelancerPlatform(form.platform);
  const aiMode = isAiPlatform(form.platform);
  const profileMode = freelancerMode || aiMode;
  const identityAccountMode = accountHub === 'freelancing' || accountHub === 'ai' || profileMode;
  const genericMode = Boolean(form.platform) && !profileMode && !identityAccountMode;
  const usAccount = isUnitedStatesCountry(form.country);
  const platformSelectOptions =
    accountHub === 'ai'
      ? AI_PLATFORM_OPTIONS
      : accountHub === 'workspace'
        ? GENERIC_ACCOUNT_OPTIONS
        : accountHub === 'people'
          ? [...FREELANCING_PLATFORM_OPTIONS, ...AI_PLATFORM_OPTIONS, ...GENERIC_ACCOUNT_OPTIONS]
          : FREELANCING_PLATFORM_OPTIONS;

  // ---- Form Dialog (shared) ----
  const FormDialog = (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogContent className="max-w-3xl max-h-[85vh] p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>{editingId ? 'Edit Account' : 'Add Account'}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(85vh-80px)]">
          <div className="px-6 pb-6">
            <Tabs value={formTab} onValueChange={setFormTab} className="mt-4">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="location">Location & Access</TabsTrigger>
                <TabsTrigger value="links">Links & Contact</TabsTrigger>
                <TabsTrigger value="security">Security</TabsTrigger>
              </TabsList>

              {/* Basic Tab */}
              <TabsContent value="basic" className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Person *</Label>
                  <Select value={form.personnel_id || undefined} onValueChange={applyPersonnelToForm}>
                    <SelectTrigger><SelectValue placeholder="Select personnel" /></SelectTrigger>
                    <SelectContent className="max-h-72">
                      {ownersForSelect(form.personnel_id).map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {personnelFullName(p)} · {personnelRoleLabel(p.role)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {accountOwners.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Add a real resident, developer, developer for job, or caller in Personnel first, then create the account.</p>
                  ) : (
                    <p className="text-xs text-muted-foreground">Only {ACCOUNT_OWNER_ROLE_HINT} can own accounts.</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First name</Label>
                    <Input value={form.first_name} onChange={(e) => set('first_name', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Last name</Label>
                    <Input value={form.last_name} onChange={(e) => set('last_name', e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={form.profile_title} onChange={(e) => set('profile_title', e.target.value)} placeholder="e.g. Senior Full-Stack Developer" />
                </div>
                <div className="space-y-2">
                  <Label>Important note</Label>
                  <Textarea value={form.important_note} onChange={(e) => set('important_note', e.target.value)} rows={3} placeholder="Reminder to read before using this account." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Platform *</Label>
                    <Select value={form.platform} onValueChange={(v) => set('platform', v)}>
                      <SelectTrigger><SelectValue placeholder="Select platform" /></SelectTrigger>
                      <SelectContent className="max-h-72">
                        {platformSelectOptions.map((p) => (
                          <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{freelancerMode ? 'Username *' : 'Login / username *'}</Label>
                    <Input value={form.username} onChange={(e) => set('username', e.target.value)} placeholder={freelancerMode ? 'Platform username' : 'Email, phone, or handle'} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Creation date</Label>
                  <Input type="date" value={form.account_created_on} onChange={(e) => set('account_created_on', e.target.value)} />
                </div>
                {identityAccountMode && (
                  <div className="space-y-2">
                    <Label>Account photo</Label>
                    <FileUpload value={form.account_photo_url} onChange={(url) => set('account_photo_url', url)} folder="account-photos" label="Upload account photo" />
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <CountrySelect
                    label="Country"
                    value={form.country}
                    onChange={(country) =>
                      setForm((prev) => {
                        const suggested = suggestedTimezoneForCountry(country);
                        return { ...prev, country, ...(suggested ? { timezone: suggested } : {}) };
                      })
                    }
                  />
                  <TimezoneSelect label="Timezone" value={form.timezone} onChange={(tz) => set('timezone', tz)} />
                </div>
                {identityAccountMode && (
                  <div className="space-y-2">
                    <Label>SSN</Label>
                    {usAccount ? (
                      <div className="relative">
                        <Input
                          type={showSsn ? 'text' : 'password'}
                          value={form.ssn}
                          onChange={(e) => set('ssn', e.target.value)}
                          placeholder="XXX-XX-XXXX"
                          className="pr-10"
                          autoComplete="off"
                        />
                        <button type="button" onClick={() => setShowSsn(!showSsn)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showSsn ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">Select United States as Country to enter the SSN for this account.</p>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={form.status} onValueChange={(v) => set('status', v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  {freelancerMode && (
                  <div className="space-y-2">
                    <Label>Badge / Tier</Label>
                    <Select value={form.badge_status} onValueChange={(v) => set('badge_status', v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {BADGE_OPTIONS.map((b) => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  )}
                </div>
                {form.status === 'disabled' && (
                  <div className="space-y-2">
                    <Label>Disabled Date</Label>
                    <Input type="datetime-local" value={form.disabled_at ? form.disabled_at.slice(0, 16) : ''} onChange={(e) => set('disabled_at', e.target.value ? new Date(e.target.value).toISOString() : '')} />
                  </div>
                )}
                {freelancerMode && (
                  <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Job Success Score (%)</Label>
                    <Input type="number" min={0} max={100} value={form.job_success_score} onChange={(e) => set('job_success_score', e.target.value)} placeholder="e.g. 97" />
                  </div>
                  <div className="space-y-2">
                    <Label>Working Hours</Label>
                    <Input value={form.working_hours} onChange={(e) => set('working_hours', e.target.value)} placeholder="e.g. 30+ hrs/week" />
                  </div>
                </div>
                  <div className="space-y-2">
                    <Label>Purchase Way</Label>
                    <Select value={form.purchase_way} onValueChange={(v) => set('purchase_way', v)}>
                      <SelectTrigger><SelectValue placeholder="How was this acquired?" /></SelectTrigger>
                      <SelectContent>
                        {PURCHASE_WAY_OPTIONS.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  </>
                )}
                {identityAccountMode && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Connected Payment Type</Label>
                    <Select value={form.connected_payment_type} onValueChange={(v) => set('connected_payment_type', v)}>
                      <SelectTrigger><SelectValue placeholder="Select payment type" /></SelectTrigger>
                      <SelectContent>
                        {PAYMENT_TYPES.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Linked Payment Account</Label>
                    <Select value={form.payment_account_id} onValueChange={(v) => set('payment_account_id', v)}>
                      <SelectTrigger><SelectValue placeholder="Link to payment account" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {paymentAccounts.map((pa) => (
                            <SelectItem key={pa.id} value={pa.id}>
                              {paymentProviderLabel(pa.provider)} — {pa.label || 'Untitled'}
                              {pa.account_identifier ? ` (${pa.account_identifier})` : ''}
                            </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Birthday</Label>
                    <Input type="date" value={form.birthday} onChange={(e) => set('birthday', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Verified</Label>
                    <Select
                      value={form.verified_status ? 'true' : 'false'}
                      onValueChange={(v) => {
                        const verified = v === 'true';
                        setForm((prev) => ({ ...prev, verified_status: verified, verified_date: verified ? prev.verified_date : '' }));
                      }}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Yes</SelectItem>
                        <SelectItem value="false">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {form.verified_status && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Verified Date</Label>
                    <Input type="date" value={form.verified_date ? form.verified_date.slice(0, 10) : ''} onChange={(e) => set('verified_date', e.target.value || '')} />
                  </div>
                </div>
                )}
                <div className="space-y-2">
                  <Label>Uploaded ID Card</Label>
                  <FileUpload value={form.uploaded_id_card_url} onChange={(url) => set('uploaded_id_card_url', url)} folder="id-cards" label="Upload ID Card" />
                </div>
                {genericMode && (
                  <div className="space-y-2">
                    <Label>Screenshots</Label>
                    <p className="text-xs text-muted-foreground">Multiple images or PDFs (dashboard, settings, etc.)</p>
                    <ImageGalleryUpload
                      urls={form.screenshot_urls as string[]}
                      onChange={(urls) => set('screenshot_urls', urls)}
                      folder="account-screenshots"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Internal notes..." rows={3} />
                </div>
              </TabsContent>

              {/* Profile Tab */}
              <TabsContent value="profile" className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={form.profile_title} onChange={(e) => set('profile_title', e.target.value)} placeholder="e.g. Senior Full-Stack Developer" />
                </div>
                <div className="space-y-2">
                  <Label>Overview</Label>
                  <Textarea value={form.profile_overview} onChange={(e) => set('profile_overview', e.target.value)} placeholder="Professional summary..." rows={4} />
                </div>
                {(identityAccountMode || freelancerMode || aiMode) && (
                  <>
                <div className="space-y-2"><Label>Skillset (comma-separated)</Label><Textarea value={form.skills} onChange={(e) => set('skills', e.target.value)} placeholder="React, TypeScript..." rows={2} /></div>
                <UniversityHistoryEditor value={form.universities} onChange={(universities) => setForm((p) => ({ ...p, universities }))} />
                <WorkHistoryEditor value={form.work_history} onChange={(work_history) => setForm((p) => ({ ...p, work_history }))} />
                <ProjectHistoryEditor value={form.project_history} onChange={(project_history) => setForm((p) => ({ ...p, project_history }))} />
                  </>
                )}
                {freelancerMode && (
                  <>
                <div className="space-y-2"><Label>Achievements</Label><Textarea value={form.achievements} onChange={(e) => set('achievements', e.target.value)} rows={3} /></div>
                <div className="space-y-2"><Label>Certifications</Label><Textarea value={form.certifications} onChange={(e) => set('certifications', e.target.value)} rows={2} /></div>
                <div className="space-y-2"><Label>Reviews / Feedback</Label><Textarea value={form.reviews} onChange={(e) => set('reviews', e.target.value)} rows={3} /></div>
                  </>
                )}
              </TabsContent>

              {/* Location & Access Tab */}
              <TabsContent value="location" className="space-y-4 pt-4">
                <div className="space-y-2"><Label>Address</Label><Input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Street address" /></div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2"><Label>City</Label><Input value={form.city} onChange={(e) => set('city', e.target.value)} /></div>
                  <div className="space-y-2"><Label>State / Region</Label><Input value={form.state} onChange={(e) => set('state', e.target.value)} /></div>
                  <div className="space-y-2"><Label>{genericMode ? 'ZIP / Pin code' : 'ZIP'}</Label><Input value={form.zip} onChange={(e) => set('zip', e.target.value)} /></div>
                </div>
                {freelancerMode && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>AnyDesk ID</Label><Input value={form.anydesk_id} onChange={(e) => set('anydesk_id', e.target.value)} /></div>
                  <div className="space-y-2">
                    <Label>AnyDesk Password</Label>
                    <div className="relative">
                      <Input type={showAnydeskPassword ? 'text' : 'password'} value={form.anydesk_password} onChange={(e) => set('anydesk_password', e.target.value)} className="pr-10" />
                      <button type="button" onClick={() => setShowAnydeskPassword(!showAnydeskPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showAnydeskPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>
                )}
              </TabsContent>

              {/* Links & Contact Tab */}
              <TabsContent value="links" className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>{form.platform === 'github' ? 'GitHub profile URL *' : 'Profile / service URL'}</Label>
                  <Input value={form.profile_url} onChange={(e) => set('profile_url', e.target.value)} placeholder="https://..." />
                </div>
                {freelancerMode && (
                  <>
                <div className="space-y-2"><Label>Portfolio URL</Label><Input value={form.portfolio_url} onChange={(e) => set('portfolio_url', e.target.value)} /></div>
                <div className="space-y-2"><Label>GitHub URL</Label><Input value={form.github_url} onChange={(e) => set('github_url', e.target.value)} /></div>
                <div className="space-y-2"><Label>Profile Screenshot</Label><FileUpload value={form.profile_screenshot_url} onChange={(url) => set('profile_screenshot_url', url)} folder="screenshots" label="Upload Screenshot" /></div>
                  </>
                )}
                {identityAccountMode && (
                  <>
                  <div className="space-y-2"><Label>LinkedIn URL</Label><Input value={form.linkedin_url} onChange={(e) => set('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." /></div>
                  <div className="space-y-2">
                    <Label>LinkedIn connection</Label>
                    <Select value={form.linkedin_connection_status || undefined} onValueChange={(v) => set('linkedin_connection_status', v)}>
                      <SelectTrigger><SelectValue placeholder="Connected or not connected" /></SelectTrigger>
                      <SelectContent>
                        {LINKEDIN_CONNECTION_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Resume</Label>
                    <FileUpload value={form.resume_url} onChange={(url) => set('resume_url', url)} folder="account-resumes" accept=".pdf,.doc,.docx,image/*" label="Upload resume" />
                    <Input value={form.resume_url} onChange={(e) => set('resume_url', e.target.value)} placeholder="Or paste resume URL" />
                  </div>
                  </>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Email (login / connected)</Label><Input type="email" value={form.connected_email} onChange={(e) => set('connected_email', e.target.value)} /></div>
                  <div className="space-y-2"><Label>Phone number</Label><PhoneInput value={form.telephone} onChange={(v) => set('telephone', v)} countryHint={form.country} /></div>
                </div>
                {identityAccountMode && (
                  <div className="space-y-2"><Label>Recovery email</Label><Input type="email" value={form.recovery_email} onChange={(e) => set('recovery_email', e.target.value)} /></div>
                )}
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-4 pt-4">
                <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
                  <p className="text-sm text-amber-800">⚠️ Sensitive information — only visible to admins</p>
                </div>
                {genericMode && (
                  <>
                    <div className="flex items-center gap-3 p-3 border rounded-md">
                      <input type="checkbox" id="auth-app" checked={form.authenticator_enabled} onChange={(e) => set('authenticator_enabled', e.target.checked)} className="rounded" />
                      <Label htmlFor="auth-app" className="cursor-pointer">Authenticator (2FA) enabled</Label>
                </div>
                    <div className="space-y-2">
                      <Label>Backup codes</Label>
                      <Textarea value={form.backup_codes} onChange={(e) => set('backup_codes', e.target.value)} placeholder="Store recovery / backup codes (one per line)" rows={4} className="font-mono text-sm" />
                    </div>
                  </>
                )}
                <div className="space-y-2">
                  <Label>Account Password</Label>
                  <div className="relative">
                    <Input type={showAccountPassword ? 'text' : 'password'} value={form.account_password} onChange={(e) => set('account_password', e.target.value)} className="pr-10" />
                    <button type="button" onClick={() => setShowAccountPassword(!showAccountPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showAccountPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Secret Key</Label>
                  <div className="relative">
                    <Input type={showSecret ? 'text' : 'password'} value={form.secret_key} onChange={(e) => set('secret_key', e.target.value)} className="pr-10" />
                    <button type="button" onClick={() => setShowSecret(!showSecret)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Security Answer</Label>
                  <div className="relative">
                    <Input type={showSecurityAnswer ? 'text' : 'password'} value={form.security_answer} onChange={(e) => set('security_answer', e.target.value)} className="pr-10" />
                    <button type="button" onClick={() => setShowSecurityAnswer(!showSecurityAnswer)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showSecurityAnswer ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            <Button onClick={handleSave} disabled={saving} className="mt-6 w-full">
              {saving ? 'Saving...' : editingId ? 'Update Account' : 'Create Account'}
            </Button>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );

  const PaymentFormDialog = (
    <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{paymentEditingId ? 'Edit payment account' : 'Add payment account'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>Person *</Label>
              <Select
                value={paymentForm.personnel_id || undefined}
                onValueChange={(v) => {
                  const person = personById(v);
                  setPaymentForm((prev) => ({
                    ...prev,
                    personnel_id: v,
                    full_name: prev.full_name || (person ? personnelFullName(person) : ''),
                  }));
                }}
              >
                <SelectTrigger><SelectValue placeholder="Select personnel" /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {ownersForSelect(paymentForm.personnel_id).map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {personnelFullName(p)} · {personnelRoleLabel(p.role)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Provider</Label>
              <Select value={paymentForm.provider} onValueChange={(v) => setPay('provider', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_PROVIDER_OPTIONS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Label</Label>
              <Input value={paymentForm.label} onChange={(e) => setPay('label', e.target.value)} placeholder="e.g. Main PayPal" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Creation date</Label>
              <Input type="date" value={paymentForm.account_created_on} onChange={(e) => setPay('account_created_on', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Account identifier</Label>
              <Input
                value={paymentForm.account_identifier}
                onChange={(e) => setPay('account_identifier', e.target.value)}
                placeholder="Email, IBAN, wallet…"
              />
            </div>
            <div className="space-y-2">
              <Label>Connected phone</Label>
              <PhoneInput value={paymentForm.connected_phone} onChange={(v) => setPay('connected_phone', v)} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={paymentForm.email} onChange={(e) => setPay('email', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Full name on account</Label>
              <Input value={paymentForm.full_name} onChange={(e) => setPay('full_name', e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Payment details</Label>
            <Textarea
              value={paymentForm.payment_details}
              onChange={(e) => setPay('payment_details', e.target.value)}
              placeholder="Bank, network, sub-accounts—avoid full card numbers"
              rows={3}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Purchase way</Label>
              <Select
                value={paymentForm.purchase_way || '__none__'}
                onValueChange={(v) => setPay('purchase_way', v === '__none__' ? '' : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Optional" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">—</SelectItem>
                  <SelectItem value="broker">Broker</SelectItem>
                  <SelectItem value="real_man">Real man</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Account health</Label>
              <Select
                value={paymentForm.status}
                onValueChange={(v) => setPay('status', v as 'good' | 'disabled')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>ID card (Google Drive link)</Label>
            <Input
              value={paymentForm.id_card_drive_url}
              onChange={(e) => setPay('id_card_drive_url', e.target.value)}
              placeholder="https://drive.google.com/..."
            />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <Switch
                checked={paymentForm.verified}
                onCheckedChange={(v) => setPay('verified', v)}
                id="p-verified"
              />
              <Label htmlFor="p-verified" className="cursor-pointer">
                Verified
              </Label>
            </div>
            {paymentForm.verified && (
              <div className="space-y-1">
                <Label className="text-xs">Verified date</Label>
                <Input
                  type="date"
                  value={paymentForm.verified_at}
                  onChange={(e) => setPay('verified_at', e.target.value)}
                  className="w-auto"
                />
              </div>
            )}
            <div className="flex items-center gap-2">
              <Switch checked={paymentForm.is_default} onCheckedChange={(v) => setPay('is_default', v)} id="p-def" />
              <Label htmlFor="p-def" className="cursor-pointer">
                Default
              </Label>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input value={paymentForm.address} onChange={(e) => setPay('address', e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>City</Label>
              <Input value={paymentForm.city} onChange={(e) => setPay('city', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <Input value={paymentForm.state} onChange={(e) => setPay('state', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>ZIP</Label>
              <Input value={paymentForm.zip} onChange={(e) => setPay('zip', e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Backup / recovery info</Label>
            <Textarea value={paymentForm.backup_info} onChange={(e) => setPay('backup_info', e.target.value)} rows={2} />
          </div>
          <div className="space-y-2 rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
            <Label>Credentials note (no password storage)</Label>
            <Textarea
              value={paymentForm.credentials_note}
              onChange={(e) => setPay('credentials_note', e.target.value)}
              placeholder="Password manager reference only"
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea value={paymentForm.notes} onChange={(e) => setPay('notes', e.target.value)} rows={2} />
          </div>
          <Button onClick={handlePaymentSave} disabled={paymentSaving} className="w-full">
            {paymentSaving ? 'Saving…' : paymentEditingId ? 'Update' : 'Create'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  // ---- Detail View ----
  const renderDetail = () => {
    if (!selectedAccount) return null;
    const acc = selectedAccount;
    const platformInfo = PLATFORMS[acc.platform] || PLATFORMS.other;
    const accFreelancer = isFreelancerPlatform(acc.platform);
    const accAi = isAiPlatform(acc.platform);
    const accProfile = accFreelancer || accAi;
    const galleryShots = parseScreenshotUrls(acc.screenshot_urls);
    const locationParts = [acc.address, acc.city, acc.state, acc.zip].filter(Boolean);
    const fullAddress = locationParts.join(', ');

    const accountActions = (
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => openEdit(acc)} className="gap-1.5"><Pencil className="h-3.5 w-3.5" />Edit</Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setDeleteConfirm({
              kind: 'freelancing',
              id: acc.id,
              label: `${platformInfo.label} @${acc.username}`,
              navigateAfter: () => goToList(acc.platform),
            })
          }
          className="gap-1.5 text-destructive hover:bg-destructive hover:text-destructive-foreground"
        >
          <Trash2 className="h-3.5 w-3.5" />Delete
        </Button>
      </div>
    );

    const accountIdentity = (
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <h2 className="text-3xl font-bold text-foreground">{platformInfo.label}</h2>
          <Badge variant="secondary" className={statusColor[acc.status] || ''}>{acc.status.charAt(0).toUpperCase() + acc.status.slice(1)}</Badge>
          {acc.verified_status && <Badge variant="outline" className="gap-1 text-emerald-700 border-emerald-300"><CheckCircle className="h-3 w-3" /> Verified</Badge>}
        </div>
        <div className="flex items-center gap-2">
          <p className="text-lg text-muted-foreground">@{acc.username}</p>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 shrink-0"
            onClick={() => void copyText(acc.username, 'Username')}
            title="Copy username"
          >
            <Copy className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
        </div>
        {(acc.first_name || acc.last_name) && (
          <p className="text-base text-foreground/80">{[acc.first_name, acc.last_name].filter(Boolean).join(' ')}</p>
        )}
        {acc.profile_title && <p className="text-base text-foreground/80">{acc.profile_title}</p>}
        <p className="text-xs text-muted-foreground">Person: {personLabel(acc.personnel_id)}</p>
        <ImportantNoteCard note={acc.important_note} />
        {formatAccountCreatedOn(acc.account_created_on) && (
          <p className="text-xs text-muted-foreground">Account created {formatAccountCreatedOn(acc.account_created_on)}</p>
        )}
        <p className="text-xs text-muted-foreground">Added {new Date(acc.created_at).toLocaleString()}</p>
      </div>
    );

    const detailSections = (
      <>
        {!accProfile && <Separator />}

        {accProfile && acc.account_photo_url && (
          <DetailSection icon={Image} title="Account photo">
            <img src={acc.account_photo_url} alt="Account photo" className="h-32 w-32 rounded-full border object-cover" />
          </DetailSection>
        )}
        {accFreelancer && acc.profile_screenshot_url && <DetailSection icon={Image} title="Profile Screenshot"><img src={acc.profile_screenshot_url} alt="Profile screenshot" className="rounded-lg border max-h-64 object-cover w-full" /></DetailSection>}
        {!accProfile && galleryShots.length > 0 && (
          <DetailSection icon={Image} title="Screenshots">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {galleryShots.map((url, i) => (
                <a key={`${url}-${i}`} href={url} target="_blank" rel="noopener noreferrer" className="block rounded-lg border overflow-hidden aspect-video bg-muted">
                  {isLikelyImageUrl(url) ? (
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="flex items-center justify-center h-full min-h-[80px] text-xs text-primary p-2 text-center">Open file</span>
                  )}
                </a>
              ))}
            </div>
          </DetailSection>
        )}
        {acc.profile_overview && <DetailSection icon={Briefcase} title="Overview"><p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-line">{acc.profile_overview}</p></DetailSection>}
        {(accProfile || accFreelancer) && acc.skills && <DetailSection icon={Star} title="Skillset"><div className="flex flex-wrap gap-2">{acc.skills.split(',').map((s, i) => <Badge key={i} variant="secondary" className="text-sm font-normal">{s.trim()}</Badge>)}</div></DetailSection>}
        {parseAccountUniversities(acc.universities_json).length > 0 && (
          <DetailSection icon={GraduationCap} title="Universities">
            {parseAccountUniversities(acc.universities_json).map((u, i) => (
              <div key={`${u.name}-${i}`} className="mb-2 rounded bg-muted/30 p-2">
                <p className="text-sm font-medium">{u.name || 'University'}</p>
                <p className="text-xs text-muted-foreground">{[u.course, u.level, u.graduate_date].filter(Boolean).join(' · ')}</p>
              </div>
            ))}
          </DetailSection>
        )}
        {parseAccountWorkHistory(acc.work_history_json).length > 0 && (
          <DetailSection icon={Briefcase} title="Working experience">
            {parseAccountWorkHistory(acc.work_history_json).map((w, i) => (
              <div key={`${w.title}-${i}`} className="mb-2 rounded bg-muted/30 p-2">
                <p className="text-sm font-medium">{w.title || 'Role'}{w.company ? ` · ${w.company}` : ''}</p>
                <p className="text-xs text-muted-foreground">{[w.start_date, w.end_date].filter(Boolean).join(' – ')}</p>
                {w.overview ? <p className="text-sm text-foreground/80 whitespace-pre-line">{w.overview}</p> : null}
              </div>
            ))}
          </DetailSection>
        )}
        {parseAccountProjectHistory(acc.project_history_json).length > 0 && (
          <DetailSection icon={FolderKanban} title="Project history">
            {parseAccountProjectHistory(acc.project_history_json).map((proj, i) => (
              <div key={`${proj.name}-${i}`} className="mb-2 rounded bg-muted/30 p-2">
                <p className="text-sm font-medium">{proj.name || 'Project'}{proj.role ? ` · ${proj.role}` : ''}</p>
                <p className="text-xs text-muted-foreground">{[proj.start_date, proj.end_date].filter(Boolean).join(' – ')}</p>
                {proj.description ? <p className="text-sm text-foreground/80 whitespace-pre-line">{proj.description}</p> : null}
              </div>
            ))}
          </DetailSection>
        )}
        {acc.resume_url && (
          <DetailSection icon={Briefcase} title="Resume">
            <a href={acc.resume_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">View resume</a>
          </DetailSection>
        )}
        {accFreelancer && acc.employment_history && <DetailSection icon={Briefcase} title="Employment History"><p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-line">{acc.employment_history}</p></DetailSection>}
        {accFreelancer && acc.achievements && <DetailSection icon={Trophy} title="Achievements"><p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-line">{acc.achievements}</p></DetailSection>}
        {accFreelancer && acc.certifications && <DetailSection icon={GraduationCap} title="Certifications"><p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-line">{acc.certifications}</p></DetailSection>}
        {accFreelancer && acc.recent_projects && <DetailSection icon={FolderKanban} title="Recent Projects"><p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-line">{acc.recent_projects}</p></DetailSection>}
        {accFreelancer && acc.reviews && <DetailSection icon={MessageSquare} title="Reviews"><p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-line">{acc.reviews}</p></DetailSection>}

        {!accProfile && <Separator />}

        {(fullAddress || acc.timezone || (accFreelancer && acc.anydesk_id) || acc.country || acc.birthday || (accProfile && acc.ssn)) && (
          <DetailSection icon={MapPin} title={accFreelancer ? 'Location & Access' : 'Location'}>
            <div className="space-y-1">
              {accProfile && acc.ssn && maskSsn(acc.ssn) && (
                <div className="flex gap-3 py-1 items-center">
                  <span className="text-sm font-medium text-muted-foreground min-w-[140px]">SSN</span>
                  <span className="text-sm text-foreground/80 flex-1 min-w-0 font-mono">{maskSsn(acc.ssn)}</span>
                  <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(acc.ssn!, 'SSN')} title="Copy SSN">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
              {formatBirthday(acc.birthday) && (
                <div className="flex gap-3 py-1 items-center">
                  <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Birthday</span>
                  <span className="text-sm text-foreground/80 flex-1 min-w-0">{formatBirthday(acc.birthday)}</span>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 shrink-0"
                    onClick={() => void copyText(formatBirthday(acc.birthday)!, 'Birthday')}
                    title="Copy birthday"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
              {acc.country && (
                <div className="flex gap-3 py-1 items-center">
                  <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Country</span>
                  <span className="text-sm text-foreground/80 flex-1 min-w-0">{acc.country}</span>
                  <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(acc.country!, 'Country')} title="Copy country">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
              {fullAddress && (
                <div className="flex gap-3 py-1 items-center">
                  <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Address</span>
                  <span className="text-sm text-foreground/80 flex-1 min-w-0 break-words">{fullAddress}</span>
                  <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(fullAddress, 'Address')} title="Copy address">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
              {acc.timezone && (
                <div className="flex gap-3 py-1 items-center">
                  <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Timezone</span>
                  <span className="text-sm text-foreground/80 flex-1 min-w-0">{acc.timezone}</span>
                  <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(acc.timezone!, 'Timezone')} title="Copy timezone">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
              {accFreelancer && acc.anydesk_id && (
                <div className="flex gap-3 py-1 items-center">
                  <span className="text-sm font-medium text-muted-foreground min-w-[140px]">AnyDesk ID</span>
                  <span className="text-sm text-foreground/80 flex-1 min-w-0 font-mono">{acc.anydesk_id}</span>
                  <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(acc.anydesk_id!, 'AnyDesk ID')} title="Copy AnyDesk ID">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </DetailSection>
        )}

        {(acc.verified_status || acc.uploaded_id_card_url) && (
          <DetailSection icon={Shield} title="Verification">
            <div className="space-y-2">
              <InfoRow label="Verified" value={acc.verified_status ? 'Yes' : 'No'} />
              {acc.verified_status && (
                <InfoRow label="Verified Date" value={acc.verified_date ? new Date(acc.verified_date).toLocaleDateString() : null} />
              )}
              {acc.uploaded_id_card_url && (
                <div className="pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">ID Card</span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={() => void copyText(acc.uploaded_id_card_url!, 'ID card URL')}
                      title="Copy ID card URL"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <img src={acc.uploaded_id_card_url} alt="Uploaded ID" className="mt-2 rounded-lg border max-h-48 object-contain" />
                </div>
              )}
            </div>
          </DetailSection>
        )}

        <DetailSection icon={ExternalLink} title="Links">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {acc.profile_url && (
              <div className="inline-flex items-center gap-1">
                <a href={acc.profile_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
                  <ExternalLink className="h-4 w-4" />
                  {acc.platform === 'github' ? 'GitHub' : 'Profile'}
                </a>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => void copyText(acc.profile_url!, 'Profile URL')} title="Copy profile URL">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {accFreelancer && acc.github_url && acc.platform !== 'github' && (
              <div className="inline-flex items-center gap-1">
                <a href={acc.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => void copyText(acc.github_url!, 'GitHub URL')} title="Copy GitHub URL">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {accProfile && acc.linkedin_connection_status && (
              <InfoRow label="LinkedIn connection" value={acc.linkedin_connection_status === 'connected' ? 'Connected' : 'Not connected'} />
            )}
            {accProfile && acc.linkedin_url && (
              <div className="inline-flex items-center gap-1">
                <a href={acc.linkedin_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                </a>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => void copyText(acc.linkedin_url!, 'LinkedIn URL')} title="Copy LinkedIn URL">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {accFreelancer && acc.portfolio_url && (
              <div className="inline-flex items-center gap-1">
                <a href={acc.portfolio_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                  <ExternalLink className="h-4 w-4" />
                  Portfolio
                </a>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => void copyText(acc.portfolio_url!, 'Portfolio URL')} title="Copy portfolio URL">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        </DetailSection>

        <DetailSection icon={Mail} title="Contact">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
            {acc.connected_email && (
              <div className="flex min-w-0 max-w-full items-center gap-1 text-sm text-foreground/80">
                <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 break-all">{acc.connected_email}</span>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => void copyText(acc.connected_email!, 'Email')} title="Copy email">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {accProfile && acc.recovery_email && (
              <div className="flex min-w-0 max-w-full items-center gap-1 text-sm text-foreground/80">
                <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 break-all">Recovery: {acc.recovery_email}</span>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => void copyText(acc.recovery_email!, 'Recovery email')} title="Copy recovery email">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {acc.telephone && (
              <div className="flex items-center gap-1 text-sm text-foreground/80">
                <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span>{acc.telephone}</span>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => void copyText(acc.telephone!, 'Phone')} title="Copy phone">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        </DetailSection>

        {(accProfile || acc.connected_payment_type || linkedPayment) && (
        <DetailSection icon={CreditCard} title="Payment">
          <div className="space-y-1">
            <InfoRow label="Payment Type" value={acc.connected_payment_type?.replace('_', ' ') || null} />
              {linkedPayment && (
                <div className="flex gap-3 py-1 items-start">
                  <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Linked payment account</span>
                  <span className="text-sm text-foreground/80 flex-1 min-w-0 break-words">
                    {paymentProviderLabel(linkedPayment.provider)} — {linkedPayment.label || '—'}
                    {linkedPayment.account_identifier ? ` (${linkedPayment.account_identifier})` : ''}
                  </span>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 shrink-0"
                    onClick={() =>
                      void copyText(
                        `${paymentProviderLabel(linkedPayment.provider)} — ${linkedPayment.label || '—'}${linkedPayment.account_identifier ? ` (${linkedPayment.account_identifier})` : ''}`,
                        'Linked payment',
                      )
                    }
                    title="Copy linked payment summary"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
          </div>
        </DetailSection>
        )}

        {!accFreelancer && (acc.authenticator_enabled || acc.backup_codes) && (
          <DetailSection icon={Shield} title="Authenticator & backup">
            <InfoRow label="Authenticator (2FA)" value={acc.authenticator_enabled ? 'Enabled' : 'Off'} />
            {acc.backup_codes && (
              <div className="mt-2">
                <div className="mb-1 flex items-center gap-2">
                  <p className="text-xs font-medium text-muted-foreground">Backup codes</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 gap-1 px-2 text-xs"
                    onClick={() => void copyText(acc.backup_codes!, 'Backup codes')}
                  >
                    <Copy className="h-3 w-3" />
                    Copy all
                  </Button>
                </div>
                <pre className="text-xs bg-muted p-3 rounded-md whitespace-pre-wrap font-mono">{acc.backup_codes}</pre>
              </div>
            )}
          </DetailSection>
        )}

        {acc.notes && (
          <div>
            {!accProfile && <Separator className="mb-8" />}
            <div className="mb-1 flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notes</p>
              <Button type="button" size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs" onClick={() => void copyText(acc.notes!, 'Notes')}>
                <Copy className="h-3 w-3" />
                Copy
              </Button>
            </div>
            <p className="text-sm text-foreground/80 whitespace-pre-line">{acc.notes}</p>
          </div>
        )}
      </>
    );

    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          {accountIdentity}
          {accountActions}
        </div>

        {accFreelancer && (
        <div className="flex flex-wrap items-center gap-2">
          {acc.badge_status && BADGES[acc.badge_status] && <Badge variant="outline" className="gap-1.5 py-1"><Award className="h-3.5 w-3.5 text-amber-500" />{BADGES[acc.badge_status]}</Badge>}
          {acc.job_success_score != null && <Badge variant="outline" className="gap-1.5 py-1"><Star className="h-3.5 w-3.5 text-amber-500" />{acc.job_success_score}% Success</Badge>}
          {acc.working_hours && <Badge variant="outline" className="gap-1.5 py-1"><Clock className="h-3.5 w-3.5" />{acc.working_hours}</Badge>}
          {acc.purchase_way && <Badge variant="outline" className="gap-1.5 py-1">{PURCHASE_WAY_OPTIONS.find(p => p.value === acc.purchase_way)?.label || acc.purchase_way}</Badge>}
        </div>
        )}

        {acc.status === 'disabled' && acc.disabled_at && (
          <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 flex items-center gap-2">
            <XCircle className="h-4 w-4 text-destructive" />
            <p className="text-sm text-destructive">Account disabled on {new Date(acc.disabled_at).toLocaleDateString()}</p>
          </div>
        )}

        {accProfile ? <ResumeDetailLayout>{detailSections}</ResumeDetailLayout> : <div className="space-y-8">{detailSections}</div>}
      </div>
    );
  };

  const renderPaymentDetail = () => {
    if (!selectedPayment) return null;
    const p = selectedPayment;
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{paymentProviderLabel(p.provider)}</h2>
            <p className="text-lg text-muted-foreground">{p.label}</p>
            <p className="text-xs text-muted-foreground">Person: {personLabel(p.personnel_id)}</p>
            {formatAccountCreatedOn(p.account_created_on) && (
              <p className="text-xs text-muted-foreground">Account created {formatAccountCreatedOn(p.account_created_on)}</p>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant={p.status === 'good' ? 'default' : 'secondary'}>{p.status === 'good' ? 'Good' : 'Disabled'}</Badge>
              {p.is_default && (
                <Badge variant="outline" className="gap-1">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> Default
                </Badge>
              )}
              {p.verified && <Badge variant="outline">Verified{p.verified_at ? ` · ${p.verified_at.slice(0, 10)}` : ''}</Badge>}
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => openPaymentEdit(p)} className="gap-1.5">
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-destructive hover:bg-destructive hover:text-destructive-foreground"
              onClick={() =>
                setDeleteConfirm({
                  kind: 'payment',
                  id: p.id,
                  label: `${paymentProviderLabel(p.provider)} — ${p.label}`,
                  navigateAfter: () => {
                    setPaymentView('list');
                    setSelectedPaymentId(null);
                  },
                })
              }
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        </div>
        <Separator />
        <DetailSection icon={CreditCard} title="Payout identity">
          <div className="space-y-1">
            {p.account_identifier && (
              <div className="flex gap-3 py-1 items-center">
                <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Identifier</span>
                <span className="text-sm text-foreground/80 flex-1 min-w-0 break-all font-mono">{p.account_identifier}</span>
                <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(p.account_identifier!, 'Identifier')} title="Copy identifier">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {p.email && (
              <div className="flex gap-3 py-1 items-center">
                <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Email</span>
                <span className="text-sm text-foreground/80 flex-1 min-w-0 break-all">{p.email}</span>
                <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(p.email!, 'Email')} title="Copy email">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {p.full_name && (
              <div className="flex gap-3 py-1 items-center">
                <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Full name</span>
                <span className="text-sm text-foreground/80 flex-1 min-w-0">{p.full_name}</span>
                <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(p.full_name!, 'Full name')} title="Copy full name">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {p.connected_phone && (
              <div className="flex gap-3 py-1 items-center">
                <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Phone</span>
                <span className="text-sm text-foreground/80 flex-1 min-w-0">{p.connected_phone}</span>
                <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(p.connected_phone!, 'Phone')} title="Copy phone">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {p.purchase_way && (
              <InfoRow label="Purchase way" value={p.purchase_way === 'broker' ? 'Broker' : 'Real man'} />
            )}
          </div>
        </DetailSection>
        {p.payment_details && (
          <DetailSection icon={FolderKanban} title="Payment details">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm whitespace-pre-line text-foreground/80 flex-1 min-w-0">{p.payment_details}</p>
              <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => void copyText(p.payment_details!, 'Payment details')} title="Copy payment details">
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </div>
          </DetailSection>
        )}
        {(p.address || p.city || p.state || p.zip) && (
          <DetailSection icon={MapPin} title="Address">
            {p.address && (
              <div className="flex gap-3 py-1 items-center">
                <span className="text-sm font-medium text-muted-foreground min-w-[140px]">Line</span>
                <span className="text-sm text-foreground/80 flex-1 min-w-0 break-words">{p.address}</span>
                <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => void copyText(p.address!, 'Address line')} title="Copy address line">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {([p.city, p.state, p.zip].filter(Boolean).join(', ') || null) && (
              <div className="flex gap-3 py-1 items-center">
                <span className="text-sm font-medium text-muted-foreground min-w-[140px]">City / State / ZIP</span>
                <span className="text-sm text-foreground/80 flex-1 min-w-0">{[p.city, p.state, p.zip].filter(Boolean).join(', ')}</span>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 shrink-0"
                  onClick={() => void copyText([p.city, p.state, p.zip].filter(Boolean).join(', '), 'City / State / ZIP')}
                  title="Copy city, state, ZIP"
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </DetailSection>
        )}
        {(p.id_card_drive_url || p.backup_info || p.credentials_note) && (
          <DetailSection icon={Shield} title="Documents & recovery">
            {p.id_card_drive_url && (
              <div className="inline-flex items-center gap-1">
                <a
                  href={p.id_card_drive_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4" /> ID card (Google Drive)
                </a>
                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => void copyText(p.id_card_drive_url!, 'Drive URL')} title="Copy Drive URL">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {p.backup_info && (
              <div className="mt-3">
                <div className="mb-1 flex items-center gap-2">
                  <p className="text-xs font-medium text-muted-foreground">Backup info</p>
                  <Button type="button" size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs" onClick={() => void copyText(p.backup_info!, 'Backup info')}>
                    <Copy className="h-3 w-3" />
                    Copy
                  </Button>
                </div>
                <p className="text-sm whitespace-pre-line">{p.backup_info}</p>
              </div>
            )}
            {p.credentials_note && (
              <div className="mt-3">
                <div className="mb-1 flex items-center gap-2">
                  <p className="text-xs font-medium text-muted-foreground">Credentials note (vault ref)</p>
                  <Button type="button" size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs" onClick={() => void copyText(p.credentials_note!, 'Credentials note')}>
                    <Copy className="h-3 w-3" />
                    Copy
                  </Button>
                </div>
                <p className="text-sm whitespace-pre-line">{p.credentials_note}</p>
              </div>
            )}
          </DetailSection>
        )}
        {p.disabled_at && p.status === 'disabled' && (
          <p className="text-sm text-muted-foreground">Disabled: {new Date(p.disabled_at).toLocaleString()}</p>
        )}
        {p.notes && (
          <>
            <Separator />
            <div>
              <div className="mb-1 flex items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notes</p>
                <Button type="button" size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs" onClick={() => void copyText(p.notes!, 'Notes')}>
                  <Copy className="h-3 w-3" />
                  Copy
                </Button>
              </div>
              <p className="text-sm whitespace-pre-line text-foreground/80">{p.notes}</p>
            </div>
          </>
        )}
      </div>
    );
  };

  const DeleteDialog = (
    <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{deleteConfirm?.kind === 'payment' ? 'Delete payment account' : 'Delete account'}</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete <strong>{deleteConfirm?.label}</strong>? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={executeDeleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  const hubTitle =
    accountHub === 'freelancing'
      ? 'Freelancing platforms'
      : accountHub === 'ai'
        ? 'AI platforms'
        : accountHub === 'workspace'
          ? 'Accounts & workspace'
          : accountHub === 'payment'
            ? 'Payment methods'
            : accountHub === 'people'
              ? 'By person'
              : '';

  const showFreelanceWorkspaceChrome = accountHub === 'freelancing' || accountHub === 'ai' || accountHub === 'workspace';
  const showPeopleHubChrome = accountHub === 'people';
  const showAccountBrowseChrome = showFreelanceWorkspaceChrome || showPeopleHubChrome;
  const selectedPersonName =
    selectedPersonId === 'unassigned' ? 'Unassigned' : selectedPersonId ? personLabel(selectedPersonId) : '';
  const peopleBrowseList = personnel.filter((p) => {
    if (!isAccountOwnerRole(p.role)) return false;
    const q = searchInput.trim().toLowerCase();
    if (!q) return true;
    return personnelFullName(p).toLowerCase().includes(q) || personnelRoleLabel(p.role).toLowerCase().includes(q);
  });
  const unassignedAccountCount = searchFiltered.filter((a) => !a.personnel_id).length
    + paymentRecords.filter((p) => !p.personnel_id).length;

  return (
    <div className="space-y-6">
      {FormDialog}
      {PaymentFormDialog}
      {DeleteDialog}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:flex-1 lg:justify-start lg:gap-8">
        <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Manage accounts</h2>
            <p className="text-sm text-muted-foreground">
              {accountHub === 'categories' && 'Choose a category: freelancing marketplaces, AI training platforms, workspace tools, payment payout accounts, or browse by person.'}
              {accountHub === 'freelancing' && 'Marketplace profiles (Upwork, Fiverr, etc.). Fields adapt to freelancing vs workspace when you add an account.'}
              {accountHub === 'ai' && 'AI training platforms (AfterQuery, Alignerr, Handshake, Snorkel, and others from aitraining.jobs).'}
              {accountHub === 'workspace' && 'Email, chat, GitHub, storage, and other non-marketplace accounts.'}
              {accountHub === 'payment' && 'PayPal, Payoneer, Wise, crypto, bank rails. Passwords are not stored—use credentials note for vault references.'}
              {accountHub === 'people' && `Accounts are created from ${ACCOUNT_OWNER_ROLE_HINT}. Open a person to see all of their accounts together.`}
            </p>
        </div>
          {accountHub !== 'categories' &&
            ((accountHub === 'payment' && paymentView === 'list') ||
              (showAccountBrowseChrome && view !== 'detail')) && (
              <ModuleSearchBar
                value={searchInput}
                onChange={setSearchInput}
                placeholder={searchPlaceholder}
                id="admin-accounts-search"
              />
            )}
        </div>
        <div className="flex shrink-0 gap-2">
          {accountHub === 'payment' && paymentView === 'list' && (
            <Button onClick={openPaymentCreate} className="gap-2">
              <Plus className="h-4 w-4" />
              Add payment account
            </Button>
          )}
          {showAccountBrowseChrome && view !== 'detail' && (
            <Button onClick={() => openCreate(selectedPlatform || undefined)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add account
            </Button>
          )}
          {showPeopleHubChrome && selectedPersonId && view !== 'detail' && (
            <Button onClick={openPaymentCreate} variant="outline" className="gap-2">
              <Plus className="h-4 w-4" />
              Add payment account
            </Button>
          )}
        </div>
      </div>

      {/* Breadcrumb */}
      {accountHub !== 'categories' && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button type="button" onClick={goToCategories} className="text-primary hover:underline font-medium">
            All categories
          </button>
          {accountHub === 'payment' ? (
            <>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              {paymentView === 'detail' && selectedPayment ? (
                <button
                  type="button"
                  onClick={() => {
                    setPaymentView('list');
                    setSelectedPaymentId(null);
                  }}
                  className="text-primary hover:underline font-medium"
                >
                  Payment methods
                </button>
              ) : (
                <span className="text-foreground font-medium">Payment methods</span>
              )}
              {paymentView === 'detail' && selectedPayment && (
                <>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-foreground font-medium">{selectedPayment.label}</span>
                </>
              )}
            </>
          ) : (
            <>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              {accountHub === 'people' && selectedPersonId ? (
                <button type="button" onClick={goToPeopleList} className="text-primary hover:underline font-medium">
                  {hubTitle}
                </button>
              ) : (
                <span className="text-foreground font-medium">{hubTitle}</span>
              )}
              {accountHub === 'people' && selectedPersonId && (
                <>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  {view === 'detail' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setView('list');
                        setSelectedAccountId(null);
                      }}
                      className="text-primary hover:underline font-medium"
                    >
                      {selectedPersonName}
                    </button>
                  ) : (
                    <span className="text-foreground font-medium">{selectedPersonName}</span>
                  )}
                </>
              )}
              {accountHub !== 'people' && (view === 'list' || view === 'detail') && (
                <>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  <button type="button" onClick={goToPlatforms} className="text-primary hover:underline font-medium">
                    All platforms
                  </button>
                </>
              )}
          {selectedPlatform && (
            <>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              {view === 'detail' ? (
                    <button
                      type="button"
                      onClick={() => goToList(selectedPlatform)}
                      className="text-primary hover:underline font-medium"
                    >
                      {platformLabel}
                    </button>
              ) : (
                <span className="text-foreground font-medium">{platformLabel}</span>
              )}
            </>
          )}
          {view === 'detail' && selectedAccount && (
            <>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-foreground font-medium">@{selectedAccount.username}</span>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* Top-level categories */}
      {accountHub === 'categories' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card
            className="cursor-pointer transition-all hover:shadow-md hover:border-primary/35 border-emerald-500/20"
            onClick={enterFreelancingHub}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500 text-lg text-white">💼</div>
                <CardTitle className="text-lg">Freelancing platforms</CardTitle>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Upwork, Fiverr, Freelancer.com, Toptal, LinkedIn marketplace, etc.</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer transition-all hover:shadow-md hover:border-primary/35 border-fuchsia-500/20"
            onClick={enterAiHub}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-fuchsia-600 text-lg text-white">🤖</div>
                <CardTitle className="text-lg">AI platforms</CardTitle>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">AfterQuery, Alignerr, Handshake, Snorkel, Mercor, and other AI training networks.</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer transition-all hover:shadow-md hover:border-primary/35 border-sky-500/20"
            onClick={enterWorkspaceHub}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-600 text-lg text-white">✉️</div>
                <CardTitle className="text-lg">Accounts & workspace</CardTitle>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Gmail, Teams, Telegram, GitHub, Dropbox, and other tools.</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer transition-all hover:shadow-md hover:border-primary/35 border-primary/25"
            onClick={enterPaymentHub}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Wallet className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Payment methods</CardTitle>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Payout rails: PayPal, Wise, Payoneer, crypto, bank—managed here only.</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer transition-all hover:shadow-md hover:border-primary/35 border-teal-500/20"
            onClick={enterPeopleHub}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-600 text-white">
                  <Users className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">By person</CardTitle>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Open a personnel record to see every freelancing, AI, workspace, and payment account they own.</p>
            </CardContent>
          </Card>
        </div>
      )}

      {accountHub === 'people' && !selectedPersonId && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {peopleBrowseList.map((person) => {
            const accountCount = accounts.filter((a) => a.personnel_id === person.id).length;
            const paymentCount = paymentRecords.filter((p) => p.personnel_id === person.id).length;
            return (
              <Card
                key={person.id}
                className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30"
                onClick={() => {
                  setSelectedPersonId(person.id);
                  setView('platforms');
                  setSelectedPlatform(null);
                  setSelectedAccountId(null);
                }}
              >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div>
                    <CardTitle className="text-lg">{personnelFullName(person)}</CardTitle>
                    <p className="text-sm text-muted-foreground">{personnelRoleLabel(person.role)}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-foreground">{accountCount + paymentCount}</p>
                  <p className="text-sm text-muted-foreground">{accountCount} accounts · {paymentCount} payment</p>
                </CardContent>
              </Card>
            );
          })}
          {unassignedAccountCount > 0 && !searchInput.trim() && (
            <Card
              className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30"
              onClick={() => {
                setSelectedPersonId('unassigned');
                setView('platforms');
                setSelectedPlatform(null);
                setSelectedAccountId(null);
              }}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg">Unassigned</CardTitle>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">{unassignedAccountCount}</p>
                <p className="text-sm text-muted-foreground">Existing accounts that still need a person</p>
              </CardContent>
            </Card>
          )}
          {peopleBrowseList.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-lg font-medium text-foreground">{searchInput.trim() ? 'No matching people' : 'No account owners yet'}</p>
                <p className="mt-1 text-sm text-muted-foreground">Add a real resident, developer, developer for job, or caller in Personnel, then create accounts from those records.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {accountHub === 'people' && selectedPersonId && view === 'platforms' && (
        <div className="space-y-6">
          {accountsInCategory.length === 0 && paymentSearchFiltered.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-lg font-medium text-foreground">No accounts for {selectedPersonName}</p>
                <Button onClick={() => openCreate()} variant="outline" className="mt-4 gap-2">
                  <Plus className="h-4 w-4" />
                  Add account
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {platformList.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {platformList.map(({ platform, info, count, activeCount }) => (
                    <Card
                      key={platform}
                      className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30"
                      onClick={() => goToList(platform)}
                    >
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div className="flex items-center gap-3">
                          <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg text-lg text-white', info.color)}>
                            {info.icon}
                          </div>
                          <CardTitle className="text-lg">{info.label}</CardTitle>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold text-foreground">{count}</p>
                        <p className="text-sm text-muted-foreground">{activeCount} active</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
              {paymentSearchFiltered.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold">Payment methods</h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {paymentSearchFiltered.map((p) => (
                      <Card
                        key={p.id}
                        className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30"
                        onClick={() => {
                          setAccountHub('payment');
                          goToPaymentDetail(p.id);
                        }}
                      >
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base font-medium">{paymentProviderLabel(p.provider)}</CardTitle>
                          <p className="text-sm text-muted-foreground">{p.label}</p>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Payment hub */}
      {accountHub === 'payment' && paymentView === 'list' && (
        <>
          <div className="flex justify-end">{PersonFilterSelect}</div>
          {paymentSearchFiltered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-lg font-medium text-foreground">
                  {searchInput.trim() ? 'No matching payment accounts' : 'No payment accounts yet'}
                </p>
                <Button onClick={openPaymentCreate} variant="outline" className="mt-4 gap-2">
                  <Plus className="h-4 w-4" />
                  Add payment account
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {paymentSearchFiltered.map((p) => (
                <Card
                  key={p.id}
                  className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30"
                  onClick={() => goToPaymentDetail(p.id)}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base font-medium">
                      {paymentProviderLabel(p.provider)}
                      {p.is_default && <Star className="h-4 w-4 fill-amber-400 text-amber-400" />}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">{p.label}</p>
                    <p className="text-xs text-muted-foreground">Person: {personLabel(p.personnel_id)}</p>
                    <Badge variant={p.status === 'good' ? 'default' : 'secondary'} className="w-fit">
                      {p.status === 'good' ? 'Good' : 'Disabled'}
                    </Badge>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground space-y-1">
                    {p.account_identifier && <p className="font-mono text-xs break-all">{p.account_identifier}</p>}
                    {p.connected_phone && <p>Phone: {p.connected_phone}</p>}
                    <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {accountHub === 'payment' && paymentView === 'detail' && renderPaymentDetail()}

      {/* Freelancing / workspace: platform grid + list + detail */}
      {showFreelanceWorkspaceChrome && view === 'platforms' && (
        <>
          <div className="flex justify-end">{PersonFilterSelect}</div>
          {accountsInCategory.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-lg font-medium text-foreground">No accounts in this category yet</p>
                <p className="mt-1 text-sm text-muted-foreground">Add an account with the correct platform type.</p>
                <Button onClick={() => openCreate()} variant="outline" className="mt-4 gap-2">
                  <Plus className="h-4 w-4" />
                  Add account
                </Button>
              </CardContent>
            </Card>
          ) : platformList.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-lg font-medium text-foreground">
                  {searchInput.trim() ? 'No matching accounts' : 'No accounts'}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {searchInput.trim() ? 'Try different keywords or clear the search.' : 'Add an account to get started.'}
                </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {platformList.map(({ platform, info, count, activeCount }) => (
                <Card
                  key={platform}
                  className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30 group"
                  onClick={() => goToList(platform)}
                >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="flex items-center gap-3">
                      <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg text-lg text-white', info.color)}>
                        {info.icon}
                      </div>
                    <CardTitle className="text-lg">{info.label}</CardTitle>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-foreground">{count}</p>
                  <p className="text-sm text-muted-foreground">{activeCount} active</p>
                </CardContent>
              </Card>
            ))}
          </div>
          )}
        </>
      )}

      {(showFreelanceWorkspaceChrome || (showPeopleHubChrome && selectedPersonId && selectedPlatform)) && view === 'list' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-end gap-2">
            {showFreelanceWorkspaceChrome ? PersonFilterSelect : null}
            <Select value={listViewMode} onValueChange={(v) => setListViewMode(v as 'card' | 'list' | 'line' | 'table')}>
              <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="card">Card mode</SelectItem>
                <SelectItem value="list">List mode</SelectItem>
                <SelectItem value="line">Line mode</SelectItem>
                <SelectItem value="table">Table mode</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (accountHub === 'people') {
                setView('platforms');
                setSelectedPlatform(null);
                setSelectedAccountId(null);
                return;
              }
              goToPlatforms();
            }}
            className="gap-2 text-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to {accountHub === 'people' ? selectedPersonName : 'platforms'}
          </Button>
          {filteredAccounts.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">
                  {searchInput.trim() ? 'No matching accounts' : 'No accounts for this platform'}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {searchInput.trim() ? 'Try different keywords or clear the search.' : ''}
                </p>
              </CardContent>
            </Card>
          ) : listViewMode === 'card' ? (
            filteredAccounts.map((acc) => (
              <Card
                key={acc.id}
                className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30"
                onClick={() => goToDetail(acc.id)}
              >
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div>
                    <p className="font-medium text-foreground">@{acc.username}</p>
                      <p className="text-xs text-muted-foreground">{personLabel(acc.personnel_id)}</p>
                      {acc.profile_title && (
                        <p className="text-sm text-muted-foreground truncate max-w-[300px]">{acc.profile_title}</p>
                      )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                    <Badge variant="secondary" className={statusColor[acc.status] || ''}>
                      {acc.status}
                    </Badge>
                    {isFreelancerPlatform(acc.platform) && acc.job_success_score != null && (
                      <span className="text-sm font-medium">{acc.job_success_score}%</span>
                    )}
                  <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(acc);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          const info = PLATFORMS[acc.platform] || PLATFORMS.other;
                          setDeleteConfirm({
                            kind: 'freelancing',
                            id: acc.id,
                            label: `${info.label} @${acc.username}`,
                          });
                        }}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            ))
          ) : listViewMode === 'line' ? (
            <Card><CardContent className="p-0">
              {filteredAccounts.map((acc) => (
                <div key={acc.id} className="flex items-center justify-between border-t px-3 py-2 first:border-t-0">
                  <button type="button" className="text-left" onClick={() => goToDetail(acc.id)}>
                    <p className="text-sm font-medium">@{acc.username}</p>
                    <p className="text-xs text-muted-foreground">{acc.profile_title || (PLATFORMS[acc.platform] || PLATFORMS.other).label}</p>
                  </button>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(acc)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => {
                      const info = PLATFORMS[acc.platform] || PLATFORMS.other;
                      setDeleteConfirm({ kind: 'freelancing', id: acc.id, label: `${info.label} @${acc.username}` });
                    }}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
            </CardContent></Card>
          ) : listViewMode === 'table' ? (
            <div className="overflow-x-auto rounded-lg border bg-card">
              <table className="min-w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><th className="px-3 py-2">Username</th><th className="px-3 py-2">Person</th><th className="px-3 py-2">Platform</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Score</th><th className="px-3 py-2 text-right">Actions</th></tr>
                </thead>
                <tbody>
                  {filteredAccounts.map((acc) => (
                    <tr key={acc.id} className="border-t hover:bg-muted/30">
                      <td className="px-3 py-2 cursor-pointer font-medium" onClick={() => goToDetail(acc.id)}>@{acc.username}</td>
                      <td className="px-3 py-2">{personLabel(acc.personnel_id)}</td>
                      <td className="px-3 py-2">{(PLATFORMS[acc.platform] || PLATFORMS.other).label}</td>
                      <td className="px-3 py-2">{acc.status}</td>
                      <td className="px-3 py-2">{acc.job_success_score != null ? `${acc.job_success_score}%` : '-'}</td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Copy username"
                          onClick={(e) => {
                            e.stopPropagation();
                            void copyText(acc.username, 'Username');
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); openEdit(acc); }} title="Edit">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAccounts.map((acc) => (
                <Card key={acc.id} className="hover:border-primary/40">
                  <CardContent className="flex items-center justify-between p-3">
                    <button type="button" className="text-left" onClick={() => goToDetail(acc.id)}>
                      <p className="font-medium">@{acc.username}</p>
                      <p className="text-xs text-muted-foreground">{(PLATFORMS[acc.platform] || PLATFORMS.other).label}</p>
                    </button>
                    <Badge variant="secondary" className={statusColor[acc.status] || ''}>{acc.status}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {showAccountBrowseChrome && view === 'detail' && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (accountHub === 'people' && !selectedPlatform) {
                setView('platforms');
                setSelectedAccountId(null);
                return;
              }
              goToList(selectedPlatform!);
            }}
            className="gap-2 text-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to {accountHub === 'people' && !selectedPlatform ? selectedPersonName : `${platformLabel} accounts`}
          </Button>
          {renderDetail()}
        </>
      )}
    </div>
  );
}
