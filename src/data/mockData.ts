export interface MeetingParticipant {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  isHost?: boolean;
  isMuted?: boolean;
  isVideoOff?: boolean;
}

export type PlatformType = 'Google Meet' | 'Zoom' | 'Microsoft Teams' | 'AuraMeet';

export interface MeetingItem {
  id: string;
  title: string;
  platform: PlatformType;
  date: string;
  time: string;
  duration: string;
  participantCount: number;
  participants: MeetingParticipant[];
  status: 'live' | 'upcoming' | 'completed';
  aiAssistantStatus: 'AI Assistant Ready' | 'AI Assistant Scheduled' | 'AI Assistant Attending' | 'AI Summary Ready';
  summary?: string;
  actionItems?: string[];
  decisions?: string[];
  importantMoments?: { time: string; text: string }[];
  transcript?: { speaker: string; time: string; text: string }[];
  notes?: string;
  project?: string;
  tags?: string[];
  isAiAttended?: boolean;
  smartHighlights?: SmartHighlight[];
}

export interface SmartHighlight {
  id: string;
  meetingId?: string;
  text: string;
  category: 'decision' | 'key_phrase' | 'action_item';
  speaker: string;
  time: string;
  confidence: number;
  isPinned: boolean;
  keywords: string[];
}

export interface CopilotMessage {
  id: string;
  sender: 'user' | 'aura';
  time: string;
  text: string;
  highlightWords?: string[];
  actions?: string[];
}

export const BRAND_ASSETS = {
  logo: 'https://lh3.googleusercontent.com/aida/AEtjO1WYZZ1EqEQkIKaJfSBRLb84iDRvv_YvM-Df3CjgtY0QXYOSjnZ6hxlJEhTBI2uhxre9sBMwHQB5b1zBqkPI4Tqr5zZ-NLbqYmrBhZC2_3erl-pwHsPf09iz6VmiH3yNAOlolKrS-mpA1HnxPDm2uUUYEjp5vj1uJiv8u60LcyUdy_iG_O6IO35doZd0Yr60cdyVQRXJyb4ZDCubGXZ-Tp0o4mvQan9BkPs9WuKE3gdS16AKj5-_EMMckPN8',
  userProfile: 'https://lh3.googleusercontent.com/aida/AEtjO1UZtBylDoJeNa4wrPfX3L8P5O-VdtdhamzWfNerZWMSw7ZbnQhXf5FhOxXNMc8cE23CFGxVT_B2fdGWd6vEwL0UlrzWQmnyfS_jKcdtKcEct0xxbYMj84a3l_IOQ7-To-7XO0STHNW8esD3o18Ixdz1o8vMa4vz2lmJarOVRX3Yiy9DuJKYbK75dTo62Ve5PwJpE4w8GEWaSZhefPgVkkFHffY7OtKpY9rwK4H20ud2R0_w_aOrzf0GJbOS'
};

export const INITIAL_COPILOT_MESSAGES: CopilotMessage[] = [
  {
    id: 'm1',
    sender: 'user',
    time: '11:25 AM',
    text: 'What was the team consensus on the deployment timeline?'
  },
  {
    id: 'm2',
    sender: 'aura',
    time: '11:25 AM',
    text: 'The architecture team aligned the rollout target for Friday 5:00 PM after automated staging checks pass.',
    highlightWords: ['Friday 5:00 PM', 'staging checks'],
    actions: ['Add to Notes', 'Copy', 'Share']
  }
];

export const INITIAL_SMART_HIGHLIGHTS: SmartHighlight[] = [
  {
    id: 'hl-1',
    meetingId: 'meet-1',
    text: 'Approved distributed Raft consensus quorum across multi-region nodes',
    category: 'decision',
    speaker: 'Sarah C. (Lead Architect)',
    time: '11:38 AM',
    confidence: 98,
    isPinned: true,
    keywords: ['Approved', 'Raft quorum', 'Multi-region']
  },
  {
    id: 'hl-2',
    meetingId: 'meet-1',
    text: 'Configured failover timeout threshold strictly at 120ms',
    category: 'decision',
    speaker: 'Alex V. (Platform Lead)',
    time: '11:42 AM',
    confidence: 96,
    isPinned: true,
    keywords: ['Failover', '120ms', 'Configured']
  },
  {
    id: 'hl-3',
    meetingId: 'meet-1',
    text: 'Publish release documentation and automated rollback runbook to wiki',
    category: 'action_item',
    speaker: 'Prerna (You)',
    time: '11:50 AM',
    confidence: 94,
    isPinned: false,
    keywords: ['Runbook', 'Wiki', 'Documentation']
  }
];

export const ASK_AURA_SUGGESTIONS = [
  'What decisions were made?',
  'What are my action items?',
  'Summarize this meeting.',
  'What should I follow up on?'
];

export const ALL_MEETINGS: MeetingItem[] = [
  {
    id: 'meet-1',
    title: 'Distributed Systems Architecture Sync',
    platform: 'Google Meet',
    date: 'Today',
    time: '11:30 AM – 12:15 PM',
    duration: '45 mins',
    participantCount: 4,
    status: 'live',
    aiAssistantStatus: 'AI Assistant Attending',
    summary: 'Aligned multi-region replication architecture and finalized failover timeouts. Confirmed staging deployment schedule with automated rollback policies.',
    decisions: [
      'Approved Raft-based distributed quorum for regional nodes',
      'Configured heartbeat failover timeout to 120ms',
      'Scheduled deployment staging sign-off for Friday 5:00 PM'
    ],
    actionItems: [
      'Verify fallback node configuration before Friday noon',
      'Review automated rollback policies in staging environment',
      'Publish zero-downtime release notes to team workspace'
    ],
    importantMoments: [
      { time: '11:34 AM', text: 'Multi-region failover strategy alignment' },
      { time: '11:42 AM', text: 'Cluster benchmark telemetry review' }
    ],
    transcript: [
      { speaker: 'Sarah C.', time: '11:31 AM', text: 'Welcome team. Today we are finalizing multi-region replication parameters.' },
      { speaker: 'Alex V.', time: '11:33 AM', text: 'Telemetry tests look solid across staging instances.' },
      { speaker: 'Prerna (You)', time: '11:36 AM', text: 'Aura is actively logging decisions and action items.' }
    ],
    notes: 'Key architectural objectives met. Team agreed on unified staging protocols.',
    project: 'Core Systems',
    tags: ['Architecture', 'Deployment', 'Infrastructure'],
    isAiAttended: true,
    participants: [
      { id: 'p1', name: 'Prerna (You)', role: 'Infrastructure Lead', isHost: true },
      { id: 'p2', name: 'Sarah C.', role: 'Lead Architect' },
      { id: 'p3', name: 'Alex V.', role: 'Platform Engineer' },
      { id: 'p4', name: 'Elena R.', role: 'DevOps Lead' }
    ]
  },
  {
    id: 'meet-2',
    title: 'Product Design & User Experience Review',
    platform: 'Zoom',
    date: 'Today',
    time: '2:30 PM – 3:15 PM',
    duration: '45 mins',
    participantCount: 3,
    status: 'upcoming',
    aiAssistantStatus: 'AI Assistant Ready',
    summary: 'Evaluating high-fidelity mobile navigation prototypes, dark mode contrast ratios, and frictionless meeting workflows.',
    decisions: [
      'Approved 5-section primary navigation hierarchy',
      'Adopted clean dark slate glass design system'
    ],
    actionItems: [
      'Finalize icon set and accessibility contrast audit',
      'Deliver interactive prototype for executive review'
    ],
    notes: 'Prepare notes on user feedback collected during beta testing.',
    project: 'Mobile UX',
    tags: ['Design', 'Mobile', 'Usability'],
    isAiAttended: true,
    participants: [
      { id: 'p1', name: 'Prerna (You)', role: 'Infrastructure Lead', isHost: true },
      { id: 'p2', name: 'Maya L.', role: 'Product Designer' },
      { id: 'p3', name: 'Jordan H.', role: 'Design Lead' }
    ]
  },
  {
    id: 'meet-3',
    title: 'Q4 Product Roadmap & Executive Alignment',
    platform: 'Microsoft Teams',
    date: 'Tomorrow',
    time: '10:00 AM – 11:00 AM',
    duration: '60 mins',
    participantCount: 4,
    status: 'upcoming',
    aiAssistantStatus: 'AI Assistant Scheduled',
    summary: 'Reviewing quarterly goals, cross-team milestone dependencies, and enterprise customer expansion roadmap.',
    decisions: [],
    actionItems: [
      'Prepare quarterly performance metrics deck',
      'Synthesize enterprise feedback themes'
    ],
    notes: 'Aura Assistant scheduled to capture full meeting brief and executive summary.',
    project: 'Strategy',
    tags: ['Roadmap', 'Leadership', 'Q4'],
    isAiAttended: true,
    participants: [
      { id: 'p1', name: 'David K.', role: 'VP Engineering', isHost: true },
      { id: 'p2', name: 'Prerna (You)', role: 'Infrastructure Lead' },
      { id: 'p3', name: 'Sarah C.', role: 'Lead Architect' }
    ]
  },
  {
    id: 'meet-4',
    title: 'Database Sharding & Query Optimization',
    platform: 'Google Meet',
    date: 'Yesterday',
    time: '3:00 PM – 3:45 PM',
    duration: '45 mins',
    participantCount: 4,
    status: 'completed',
    aiAssistantStatus: 'AI Summary Ready',
    summary: 'Analyzed distributed table partition benchmarks. Decoupled read replicas from primary transactional nodes to prevent lock contention.',
    decisions: [
      'Adopted partitioned hash ring architecture for horizontal scale',
      'Enforced immutable audit log streaming to encrypted storage'
    ],
    actionItems: [
      'Run stress test with synthetic workload',
      'Update query routing middleware documentation'
    ],
    transcript: [
      { speaker: 'Elena R.', time: '3:02 PM', text: 'Query latency spikes observed during peak hours.' },
      { speaker: 'Sarah C.', time: '3:08 PM', text: 'Decoupling read replicas from primary write paths alleviates contention.' }
    ],
    notes: 'Full technical summary generated by Aura. Consensus reached across all participants.',
    project: 'Data Infrastructure',
    tags: ['Database', 'Performance'],
    isAiAttended: true,
    participants: [
      { id: 'p1', name: 'Elena R.', role: 'DevOps Specialist', isHost: true },
      { id: 'p2', name: 'Sarah C.', role: 'Lead Architect' },
      { id: 'p3', name: 'Alex V.', role: 'Platform Engineer' },
      { id: 'p4', name: 'Prerna (You)', role: 'Infrastructure Lead' }
    ]
  }
];

export const BRAIN_SECTIONS = {
  recentContext: [
    { title: 'Multi-Region Replication Rollout', time: 'Updated 20 mins ago', summary: 'Staging deployment target scheduled for Friday 5:00 PM with 120ms failover timeout.' },
    { title: 'Read-Replica Query Decoupling', time: 'Updated yesterday', summary: 'Table partition benchmarks achieved 40% reduction in query queue latencies.' },
    { title: 'Security Attestation Sign-off', time: 'Updated 2 days ago', summary: 'Service account credentials rotated; encryption validated.' }
  ],
  projects: [
    { name: 'Core Systems 2.0', meetingsCount: 14, lastActive: 'Today' },
    { name: 'Data Infrastructure', meetingsCount: 8, lastActive: 'Yesterday' },
    { name: 'Security & Governance', meetingsCount: 6, lastActive: 'Sep 21' },
    { name: 'Mobile UX Redesign', meetingsCount: 5, lastActive: 'Today' }
  ],
  importantPeople: [
    { name: 'Sarah C.', role: 'Lead Architect', meetingsShared: 18 },
    { name: 'Alex V.', role: 'Platform Engineer', meetingsShared: 12 },
    { name: 'Elena R.', role: 'DevOps Lead', meetingsShared: 9 },
    { name: 'Marcus B.', role: 'Security Lead', meetingsShared: 7 }
  ],
  decisions: [
    { text: 'Approved Raft-based distributed quorum for regional nodes', meeting: 'Distributed Systems Architecture Sync', date: 'Today' },
    { text: 'Scheduled deployment staging sign-off for Friday 5:00 PM', meeting: 'Distributed Systems Architecture Sync', date: 'Today' },
    { text: 'Adopted partitioned hash ring architecture for horizontal scale', meeting: 'Database Sharding & Query Optimization', date: 'Yesterday' }
  ],
  topics: ['Architecture', 'Deployment', 'Database', 'Security', 'Mobile UX', 'Failover', 'Performance'],
  preferences: [
    { label: 'Automatic AI Attendance', enabled: true, desc: 'Let Aura attend meetings when you have conflicts' },
    { label: 'Executive Summaries', enabled: true, desc: 'Generate high-level summaries for leadership review' },
    { label: 'Action Item Tracking', enabled: true, desc: 'Extract and sync follow-ups to your workspace' }
  ]
};

export const USER_PROFILE_DATA = {
  name: 'Prerna',
  email: 'prerna.1251070540@vit.edu',
  role: 'Infrastructure Lead',
  department: 'Core Systems Engineering',
  avatar: BRAND_ASSETS.userProfile,
  membership: 'Aura Enterprise',
  stats: {
    meetingsAttended: 42,
    aiHoursSaved: '18.5 hrs',
    actionItemsExtracted: 67,
    decisionsIndexed: 31
  }
};
