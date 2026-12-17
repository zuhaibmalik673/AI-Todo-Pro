export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: 'work' | 'study' | 'personal' | 'health' | 'finance' | 'shopping' | 'custom';
  dueDate: string;
  time: string;
  status: 'todo' | 'in-progress' | 'completed';
  estimatedDuration: number;
  tags: string[];
  notes: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  deadline: string;
  progress: number;
  milestones: { id: string; title: string; completed: boolean }[];
  color: string;
  icon: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: 'created' | 'completed' | 'edited' | 'deleted' | 'archived';
  taskId: string;
  taskTitle: string;
  timestamp: string;
}

export interface AIChat {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const defaultTasks: Task[] = [
  {
    id: '1',
    title: 'Design new landing page',
    description: 'Create a modern, conversion-focused landing page for the product launch',
    priority: 'high',
    category: 'work',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    time: '14:00',
    status: 'in-progress',
    estimatedDuration: 180,
    tags: ['design', 'frontend'],
    notes: 'Use the new brand kit',
    archived: false,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Review team pull requests',
    description: 'Review outstanding PRs from the development team',
    priority: 'medium',
    category: 'work',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    time: '10:00',
    status: 'todo',
    estimatedDuration: 60,
    tags: ['code-review', 'team'],
    notes: '',
    archived: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Morning workout routine',
    description: '30 minutes cardio and strength training',
    priority: 'medium',
    category: 'health',
    dueDate: new Date().toISOString().split('T')[0],
    time: '07:00',
    status: 'completed',
    estimatedDuration: 45,
    tags: ['fitness', 'morning'],
    notes: '',
    archived: false,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Prepare quarterly report',
    description: 'Compile Q2 metrics and prepare presentation for stakeholders',
    priority: 'critical',
    category: 'work',
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    time: '09:00',
    status: 'todo',
    estimatedDuration: 240,
    tags: ['reporting', 'quarterly'],
    notes: 'Need data from finance team',
    archived: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'Buy groceries',
    description: 'Weekly grocery shopping',
    priority: 'low',
    category: 'shopping',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    time: '18:00',
    status: 'todo',
    estimatedDuration: 60,
    tags: ['weekly'],
    notes: 'Don\'t forget the milk!',
    archived: false,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '6',
    title: 'Study TypeScript advanced patterns',
    description: 'Go through advanced generics, conditional types, and mapped types',
    priority: 'high',
    category: 'study',
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
    time: '15:00',
    status: 'in-progress',
    estimatedDuration: 120,
    tags: ['typescript', 'learning'],
    notes: 'Focus on utility types',
    archived: false,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const defaultGoals: Goal[] = [
  {
    id: 'g1',
    title: 'Master React Ecosystem',
    description: 'Become proficient in React, Next.js, and related libraries',
    deadline: new Date(Date.now() + 86400000 * 90).toISOString().split('T')[0],
    progress: 65,
    milestones: [
      { id: 'm1', title: 'Complete React fundamentals', completed: true },
      { id: 'm2', title: 'Build 3 projects', completed: true },
      { id: 'm3', title: 'Learn Next.js', completed: false },
      { id: 'm4', title: 'Master state management', completed: false },
    ],
    color: '#7c3aed',
    icon: 'code',
    createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
  },
  {
    id: 'g2',
    title: 'Get Fit & Healthy',
    description: 'Achieve consistent workout routine and healthy eating habits',
    deadline: new Date(Date.now() + 86400000 * 60).toISOString().split('T')[0],
    progress: 40,
    milestones: [
      { id: 'm5', title: 'Work out 5x per week', completed: true },
      { id: 'm6', title: 'Meal prep every Sunday', completed: false },
      { id: 'm7', title: 'Run 5km under 25 min', completed: false },
    ],
    color: '#10b981',
    icon: 'heart',
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
  {
    id: 'g3',
    title: 'Financial Independence',
    description: 'Build emergency fund and start investing regularly',
    deadline: new Date(Date.now() + 86400000 * 180).toISOString().split('T')[0],
    progress: 25,
    milestones: [
      { id: 'm8', title: 'Save $10,000 emergency fund', completed: false },
      { id: 'm9', title: 'Start monthly investments', completed: true },
      { id: 'm10', title: 'Create budget tracking system', completed: false },
    ],
    color: '#f59e0b',
    icon: 'dollar-sign',
    createdAt: new Date(Date.now() - 86400000 * 45).toISOString(),
  },
];

export const motivationalQuotes = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "You don't have to be extreme, just consistent.", author: "Unknown" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "It does not matter how slowly you go, as long as you do not stop.", author: "Confucius" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
];

export const aiSuggestions = [
  { type: 'priority', text: 'Complete the quarterly report - it\'s due in 5 days', icon: 'alert-triangle' },
  { type: 'order', text: 'Start with high-priority tasks, then move to medium', icon: 'arrow-right' },
  { type: 'tip', text: 'Use the Pomodoro technique: 25 min focus, 5 min break', icon: 'lightbulb' },
  { type: 'estimate', text: 'Estimated completion time for today: 4.5 hours', icon: 'clock' },
];

export const aiPromptSuggestions = [
  'Plan my day',
  'Prioritize my work',
  'Break this task into subtasks',
  'Summarize today\'s progress',
  'Motivate me',
  'Help me focus',
  'What should I work on next?',
  'Generate a productivity report',
];
