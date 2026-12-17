import { useTasks } from '@/context/TaskContext';
import { Card } from '@/components/ui/Card';
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend,
} from 'recharts';
import { TrendingUp, Target, Brain, Zap } from 'lucide-react';

const COLORS = ['#7c3aed', '#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#84cc16', '#f59e0b'];

const weeklyProductivity = [
  { day: 'Mon', completed: 3, total: 4, focus: 75 },
  { day: 'Tue', completed: 5, total: 6, focus: 83 },
  { day: 'Wed', completed: 2, total: 3, focus: 67 },
  { day: 'Thu', completed: 6, total: 7, focus: 86 },
  { day: 'Fri', completed: 4, total: 5, focus: 80 },
  { day: 'Sat', completed: 2, total: 2, focus: 100 },
  { day: 'Sun', completed: 1, total: 3, focus: 33 },
];

const monthlyData = [
  { month: 'Jan', tasks: 45, completed: 38 },
  { month: 'Feb', tasks: 52, completed: 41 },
  { month: 'Mar', tasks: 48, completed: 39 },
  { month: 'Apr', tasks: 61, completed: 52 },
  { month: 'May', tasks: 55, completed: 47 },
  { month: 'Jun', tasks: 58, completed: 50 },
];

export function Analytics() {
  const { tasks } = useTasks();

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.filter(t => !t.archived).forEach(t => {
      counts[t.category] = (counts[t.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }));
  }, [tasks]);

  const priorityData = useMemo(() => {
    const counts: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
    tasks.filter(t => !t.archived).forEach(t => {
      counts[t.priority]++;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }));
  }, [tasks]);

  const totalTasks = tasks.filter(t => !t.archived).length;
  const completedTasks = tasks.filter(t => t.status === 'completed' && !t.archived).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const inProgress = tasks.filter(t => t.status === 'in-progress' && !t.archived).length;

  const productivityScore = useMemo(() => {
    if (totalTasks === 0) return 0;
    return Math.round((completedTasks / totalTasks) * 100);
  }, [completedTasks, totalTasks]);

  const focusScore = useMemo(() => {
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress' && !t.archived).length;
    const todoTasks = tasks.filter(t => t.status === 'todo' && !t.archived).length;
    if (todoTasks + inProgressTasks === 0) return 100;
    return Math.round((inProgressTasks / (todoTasks + inProgressTasks)) * 100);
  }, [tasks]);

  const statsCards = [
    { label: 'Productivity Score', value: `${productivityScore}%`, icon: TrendingUp, color: 'from-primary-500 to-accent-500' },
    { label: 'Focus Score', value: `${focusScore}%`, icon: Brain, color: 'from-emerald-500 to-teal-500' },
    { label: 'Completion Rate', value: `${completionRate}%`, icon: Target, color: 'from-amber-500 to-orange-500' },
    { label: 'In Progress', value: inProgress.toString(), icon: Zap, color: 'from-violet-500 to-purple-500' },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 rounded-xl px-3 py-2 shadow-xl border border-gray-100 dark:border-gray-700 text-xs">
          <p className="font-medium text-gray-900 dark:text-white mb-1">{label}</p>
          {payload.map((entry: any, i: number) => (
            <p key={i} style={{ color: entry.color }}>{entry.name}: {entry.value}</p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Track your productivity and performance</p>
      </div>

      {/* Score Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card hover className="relative overflow-hidden">
                <div className={cn(
                  'absolute top-0 right-0 w-24 h-24 -mr-6 -mt-6 rounded-full opacity-10',
                  stat.color.replace('from-', 'bg-').split(' ')[0]
                )} />
                <div className="relative z-10">
                  <div className={cn(
                    'w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center mb-2 shadow-lg',
                    stat.color
                  )}>
                    <Icon size={16} className="text-white" />
                  </div>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Productivity */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Weekly Productivity</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyProductivity} barGap={4}>
                <defs>
                  <linearGradient id="completedG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" stopOpacity={1} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.8} />
                  </linearGradient>
                  <linearGradient id="totalG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c4b5fd" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#a5b4fc" stopOpacity={0.3} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" fill="url(#totalG)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completed" fill="url(#completedG)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Monthly Completion Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="monthlyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="completed" stroke="#7c3aed" strokeWidth={2} fill="url(#monthlyGrad)" />
                <Area type="monotone" dataKey="tasks" stroke="#6366f1" strokeWidth={2} strokeDasharray="4 4" fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Task Categories */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Task Categories</h3>
          <div className="h-72 flex items-center justify-center">
            {categoryData.length === 0 ? (
              <p className="text-sm text-gray-400">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value) => <span className="text-xs text-gray-500">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Priority Distribution */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Priority Distribution</h3>
          <div className="h-72">
            {priorityData.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-sm text-gray-400">No data</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData} layout="vertical" barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {priorityData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}
