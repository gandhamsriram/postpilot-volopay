const now = new Date();

function addDays(days, hours = 10, minutes = 0) {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

export const INITIAL_POSTS = [
  {
    id: 'post-101',
    title: 'Q4 Product Roadmap Launch',
    content:
      'Excited to share our Q4 Product Roadmap! Smarter scheduling, unified inbox, and native MCP workflows for teams who ship fast. What feature are you most excited about?',
    platforms: ['linkedin', 'x'],
    hashtags: ['ProductLaunch', 'SaaS', 'BuildInPublic', 'PostPilot'],
    status: 'published',
    scheduledAt: addDays(-5, 9, 30),
    publishedAt: addDays(-5, 9, 30),
    imageUrl:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
    metrics: { impressions: 4820, engagement: 312, clicks: 148 },
    updatedAt: addDays(-5, 9, 30),
  },
  {
    id: 'post-102',
    title: 'Design System Principles',
    content:
      'Consistency beats complexity every time. Here are 4 spacing & typography rules we use at PostPilot to keep our interface calm and focused.',
    platforms: ['instagram', 'linkedin'],
    hashtags: ['DesignSystems', 'UIUX', 'ProductDesign'],
    status: 'published',
    scheduledAt: addDays(-3, 14, 0),
    publishedAt: addDays(-3, 14, 0),
    imageUrl:
      'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=900&q=80',
    metrics: { impressions: 3290, engagement: 274, clicks: 96 },
    updatedAt: addDays(-3, 14, 0),
  },
  {
    id: 'post-103',
    title: 'Creator Workflow Tips',
    content:
      'Batch-create your weekly content on Monday morning, schedule across 4 channels in 10 minutes, and spend the rest of the week engaging with your community.',
    platforms: ['facebook', 'instagram', 'x'],
    hashtags: ['ContentCreator', 'SocialMediaTips', 'Productivity'],
    status: 'published',
    scheduledAt: addDays(-1, 11, 15),
    publishedAt: addDays(-1, 11, 15),
    imageUrl: '',
    metrics: { impressions: 2150, engagement: 168, clicks: 64 },
    updatedAt: addDays(-1, 11, 15),
  },
  {
    id: 'post-104',
    title: 'MCP Server Integration Walkthrough',
    content:
      'Connect Claude directly to your PostPilot workspace using Model Context Protocol (MCP). Draft, review, and queue posts without leaving your workflow.',
    platforms: ['linkedin', 'x'],
    hashtags: ['MCP', 'Claude', 'DeveloperTools', 'Automation'],
    status: 'scheduled',
    scheduledAt: addDays(1, 10, 0),
    publishedAt: null,
    imageUrl:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
    metrics: { impressions: 0, engagement: 0, clicks: 0 },
    updatedAt: addDays(0, 8, 20),
  },
  {
    id: 'post-105',
    title: 'Weekend Community Spotlight',
    content:
      'Shoutout to the agencies and solo founders planning over 12,000 posts this month on PostPilot! Drop your handle below so we can feature your brand.',
    platforms: ['instagram', 'facebook'],
    hashtags: ['Community', 'Founders', 'Marketing'],
    status: 'scheduled',
    scheduledAt: addDays(3, 16, 30),
    publishedAt: null,
    imageUrl:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
    metrics: { impressions: 0, engagement: 0, clicks: 0 },
    updatedAt: addDays(0, 9, 45),
  },
  {
    id: 'post-106',
    title: 'Monthly Analytics Benchmark Report',
    content:
      'Short-form carousels on LinkedIn and Instagram saw 2.4x higher saves this quarter compared to plain link posts. Full breakdown inside.',
    platforms: ['linkedin'],
    hashtags: ['SocialAnalytics', 'GrowthMarketing', 'B2BSaaS'],
    status: 'scheduled',
    scheduledAt: addDays(5, 13, 0),
    publishedAt: null,
    imageUrl: '',
    metrics: { impressions: 0, engagement: 0, clicks: 0 },
    updatedAt: addDays(0, 11, 0),
  },
  {
    id: 'post-107',
    title: 'Behind the Scenes: Dark Mode Exploration',
    content:
      'Testing high-contrast slate surfaces for late-night content planning. Should we ship this in the next release?',
    platforms: ['x', 'instagram'],
    hashtags: ['WIP', 'SaaSDesign', 'PostPilot'],
    status: 'draft',
    scheduledAt: null,
    publishedAt: null,
    imageUrl: '',
    metrics: { impressions: 0, engagement: 0, clicks: 0 },
    updatedAt: addDays(-1, 18, 10),
  },
  {
    id: 'post-108',
    title: 'Customer Case Study: Acme Studio',
    content:
      'How Acme Studio cut social scheduling time by 65% across 14 client accounts using PostPilot calendars and draft approvals.',
    platforms: ['linkedin', 'facebook'],
    hashtags: ['CaseStudy', 'AgencyLife', 'SocialMediaManagement'],
    status: 'draft',
    scheduledAt: null,
    publishedAt: null,
    imageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    metrics: { impressions: 0, engagement: 0, clicks: 0 },
    updatedAt: addDays(0, 7, 15),
  },
];

export const INITIAL_ACCOUNTS = [
  {
    id: 'acc-ig',
    platform: 'instagram',
    connected: true,
    accountName: 'PostPilot HQ',
    handle: 'postpilot.app',
    followers: 14820,
    lastSynced: addDays(0, 9, 0),
    autoPublish: true,
  },
  {
    id: 'acc-li',
    platform: 'linkedin',
    connected: true,
    accountName: 'PostPilot Inc.',
    handle: 'postpilot-inc',
    followers: 9340,
    lastSynced: addDays(0, 9, 0),
    autoPublish: true,
  },
  {
    id: 'acc-x',
    platform: 'x',
    connected: true,
    accountName: 'PostPilot',
    handle: 'postpilot_io',
    followers: 6410,
    lastSynced: addDays(0, 8, 45),
    autoPublish: true,
  },
  {
    id: 'acc-fb',
    platform: 'facebook',
    connected: false,
    accountName: 'PostPilot Official',
    handle: 'postpilotofficial',
    followers: 4120,
    lastSynced: addDays(-4, 12, 0),
    autoPublish: false,
  },
];

export const INITIAL_ACTIVITIES = [
  {
    id: 'act-1',
    type: 'scheduled',
    message: 'Scheduled "MCP Server Integration Walkthrough" for LinkedIn & X',
    timestamp: addDays(0, 8, 20),
  },
  {
    id: 'act-2',
    type: 'published',
    message: 'Published "Creator Workflow Tips" across 3 platforms',
    timestamp: addDays(-1, 11, 15),
  },
  {
    id: 'act-3',
    type: 'draft',
    message: 'Saved draft "Customer Case Study: Acme Studio"',
    timestamp: addDays(0, 7, 15),
  },
  {
    id: 'act-4',
    type: 'account',
    message: 'Synced Instagram (@postpilot.app) follower metrics',
    timestamp: addDays(0, 9, 0),
  },
];

export const INITIAL_SETTINGS = {
  profile: {
    name: 'Alex Morgan',
    email: 'alex@postpilot.io',
    role: 'Head of Content',
    company: 'PostPilot Studio',
    bio: 'Planning smarter social campaigns across B2B and creator channels.',
  },
  preferences: {
    workspaceName: 'PostPilot HQ',
    timezone: 'America/New_York',
    defaultHashtags: '#PostPilot #ContentStrategy',
    emailDigest: true,
    publishAlerts: true,
    mcpEnabled: true,
    mcpEndpoint: 'stdio://postpilot-mcp-server',
  },
};

export const WEEKLY_STATS_SERIES = [
  { day: 'Mon', published: 4, scheduled: 3, engagement: 420 },
  { day: 'Tue', published: 6, scheduled: 2, engagement: 580 },
  { day: 'Wed', published: 3, scheduled: 5, engagement: 390 },
  { day: 'Thu', published: 7, scheduled: 4, engagement: 710 },
  { day: 'Fri', published: 5, scheduled: 6, engagement: 640 },
  { day: 'Sat', published: 2, scheduled: 3, engagement: 310 },
  { day: 'Sun', published: 3, scheduled: 2, engagement: 365 },
];
