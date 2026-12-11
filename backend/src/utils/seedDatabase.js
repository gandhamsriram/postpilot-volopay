import { User } from '../models/User.js';
import { Post } from '../models/Post.js';
import { SocialAccount } from '../models/SocialAccount.js';
import { ScheduledPost } from '../models/ScheduledPost.js';
import { PublishingHistory } from '../models/PublishingHistory.js';

function addDays(days, hours = 10, minutes = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

/**
 * Seeds initial MongoDB collections only when the database is empty.
 * Once seeded, all reads and writes operate directly on MongoDB.
 */
export async function ensureInitialData() {
  let user = await User.findOne({ email: 'sriram@postpilot.io' }) || await User.findOne({ email: 'alex@postpilot.io' });
  if (!user) {
    user = await User.create({
      name: 'Sriram',
      email: 'sriram@postpilot.io',
      password: 'postpilot123',
      role: 'Head of Content',
      company: 'PostPilot Studio',
      bio: 'Planning smarter social campaigns across B2B and creator channels.',
    });
  }

  const accountCount = await SocialAccount.countDocuments();
  if (accountCount === 0) {
    await SocialAccount.insertMany([
      {
        platform: 'instagram',
        accountName: 'PostPilot HQ',
        handle: 'postpilot.app',
        connected: true,
        followers: 14820,
        autoPublish: true,
        lastSynced: addDays(0, 9, 0),
        userId: user._id,
      },
      {
        platform: 'linkedin',
        accountName: 'PostPilot Inc.',
        handle: 'postpilot-inc',
        connected: true,
        followers: 9340,
        autoPublish: true,
        lastSynced: addDays(0, 9, 0),
        userId: user._id,
      },
      {
        platform: 'x',
        accountName: 'PostPilot',
        handle: 'postpilot_io',
        connected: true,
        followers: 6410,
        autoPublish: true,
        lastSynced: addDays(0, 8, 45),
        userId: user._id,
      },
      {
        platform: 'facebook',
        accountName: 'PostPilot Official',
        handle: 'postpilotofficial',
        connected: false,
        followers: 4120,
        autoPublish: false,
        lastSynced: addDays(-4, 12, 0),
        userId: user._id,
      },
    ]);
  }

  const postCount = await Post.countDocuments();
  if (postCount === 0) {
    const seededPosts = await Post.insertMany([
      {
        title: 'Q4 Product Roadmap Launch',
        caption:
          'Excited to share our Q4 Product Roadmap! Smarter scheduling, unified inbox, and native MCP workflows for teams who ship fast. What feature are you most excited about?',
        platform: ['linkedin', 'x'],
        hashtags: ['ProductLaunch', 'SaaS', 'BuildInPublic', 'PostPilot'],
        status: 'Published',
        scheduledDate: addDays(-5, 9, 30),
        publishedAt: addDays(-5, 9, 30),
        imageUrl:
          'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
        metrics: { impressions: 4820, engagement: 312, clicks: 148 },
        userId: user._id,
      },
      {
        title: 'Design System Principles',
        caption:
          'Consistency beats complexity every time. Here are 4 spacing & typography rules we use at PostPilot to keep our interface calm and focused.',
        platform: ['instagram', 'linkedin'],
        hashtags: ['DesignSystems', 'UIUX', 'ProductDesign'],
        status: 'Published',
        scheduledDate: addDays(-3, 14, 0),
        publishedAt: addDays(-3, 14, 0),
        imageUrl:
          'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=900&q=80',
        metrics: { impressions: 3290, engagement: 274, clicks: 96 },
        userId: user._id,
      },
      {
        title: 'Creator Workflow Tips',
        caption:
          'Batch-create your weekly content on Monday morning, schedule across 4 channels in 10 minutes, and spend the rest of the week engaging with your community.',
        platform: ['facebook', 'instagram', 'x'],
        hashtags: ['ContentCreator', 'SocialMediaTips', 'Productivity'],
        status: 'Published',
        scheduledDate: addDays(-1, 11, 15),
        publishedAt: addDays(-1, 11, 15),
        imageUrl: '',
        metrics: { impressions: 2150, engagement: 168, clicks: 64 },
        userId: user._id,
      },
      {
        title: 'MCP Server Integration Walkthrough',
        caption:
          'Connect Claude directly to your PostPilot workspace using Model Context Protocol (MCP). Draft, review, and queue posts without leaving your workflow.',
        platform: ['linkedin', 'x'],
        hashtags: ['MCP', 'Claude', 'DeveloperTools', 'Automation'],
        status: 'Scheduled',
        scheduledDate: addDays(1, 10, 0),
        imageUrl:
          'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
        userId: user._id,
      },
      {
        title: 'Weekend Community Spotlight',
        caption:
          'Shoutout to the agencies and solo founders planning over 12,000 posts this month on PostPilot! Drop your handle below so we can feature your brand.',
        platform: ['instagram', 'facebook'],
        hashtags: ['Community', 'Founders', 'Marketing'],
        status: 'Scheduled',
        scheduledDate: addDays(3, 16, 30),
        imageUrl:
          'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
        userId: user._id,
      },
      {
        title: 'Behind the Scenes: Dark Mode Exploration',
        caption:
          'Testing high-contrast slate surfaces for late-night content planning. Should we ship this in the next release?',
        platform: ['x', 'instagram'],
        hashtags: ['WIP', 'SaaSDesign', 'PostPilot'],
        status: 'Draft',
        userId: user._id,
      },
    ]);

    const scheduledDocs = seededPosts
      .filter((p) => p.status === 'Scheduled' && p.scheduledDate)
      .map((p) => ({
        postId: p._id,
        platforms: p.platform,
        scheduledDate: p.scheduledDate,
        status: 'Pending',
      }));

    if (scheduledDocs.length) {
      await ScheduledPost.insertMany(scheduledDocs);
    }

    await PublishingHistory.insertMany([
      {
        postId: seededPosts[3]._id,
        action: 'scheduled',
        message: 'Scheduled "MCP Server Integration Walkthrough" for LinkedIn & X',
        platforms: seededPosts[3].platform,
      },
      {
        postId: seededPosts[2]._id,
        action: 'published',
        message: 'Published "Creator Workflow Tips" across 3 platforms',
        platforms: seededPosts[2].platform,
      },
      {
        postId: seededPosts[5]._id,
        action: 'draft',
        message: 'Saved draft "Behind the Scenes: Dark Mode Exploration"',
        platforms: seededPosts[5].platform,
      },
    ]);
  }
}
