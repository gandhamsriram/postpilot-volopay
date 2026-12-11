export const PLATFORMS = {
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    handlePrefix: '@',
    color: '#E1306C',
    bgLight: 'bg-pink-50',
    textLight: 'text-pink-700',
    borderLight: 'border-pink-200',
    dotColor: 'bg-pink-500',
    maxChars: 2200,
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    handlePrefix: '',
    color: '#1877F2',
    bgLight: 'bg-blue-50',
    textLight: 'text-blue-700',
    borderLight: 'border-blue-200',
    dotColor: 'bg-blue-500',
    maxChars: 63206,
  },
  linkedin: {
    id: 'linkedin',
    name: 'LinkedIn',
    handlePrefix: '',
    color: '#0A66C2',
    bgLight: 'bg-sky-50',
    textLight: 'text-sky-700',
    borderLight: 'border-sky-200',
    dotColor: 'bg-sky-600',
    maxChars: 3000,
  },
  x: {
    id: 'x',
    name: 'X',
    handlePrefix: '@',
    color: '#0F172A',
    bgLight: 'bg-slate-100',
    textLight: 'text-slate-800',
    borderLight: 'border-slate-300',
    dotColor: 'bg-slate-900',
    maxChars: 280,
  },
};

export const PLATFORM_LIST = Object.values(PLATFORMS);

export const POST_STATUSES = {
  published: {
    id: 'published',
    label: 'Published',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  scheduled: {
    id: 'scheduled',
    label: 'Scheduled',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500',
  },
  draft: {
    id: 'draft',
    label: 'Draft',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  failed: {
    id: 'failed',
    label: 'Failed',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
};
