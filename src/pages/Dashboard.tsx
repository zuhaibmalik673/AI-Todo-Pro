import { useTasks } from '@/context/TaskContext';
import { useGoals } from '@/context/GoalContext';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { motion } from 'framer-motion';
import {
  CheckCircle2, Clock, AlertCircle, Target, TrendingUp, Sparkles,
  ListTodo, Zap, Brain, ArrowRight, Calendar,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { motivationalQuotes, aiSuggestions } from '@/data/initialData';
import { getGreeting, firstNameOf } from '@/utils/greeting';
import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const quote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];

const weeklyData = [
  { day: 'Mon', tasks: 4, completed: 3 },
  { day: 'Tue', tasks: 6, completed: 5 },
  { day: 'Wed', tasks: 3, completed: 2 },
  { day: 'Thu', tasks: 7, completed: 6 },
  { day: 'Fri', tasks: 5, completed: 4 },
  { day: 'Sat', tasks: 2, completed: 2 },
  { day: 'Sun', tasks: 3, completed: 1 },
];

const statCards = [
  { label: 'Total Tasks', icon: ListTodo, color: 'from-primary-500 to-accent-500', shadow: 'shadow-primary-500/20' },
  { label: 'Completed', icon: CheckCircle2, color: 'from-emerald-500 to-teal-500', shadow: 'shadow-emerald-500/20' },
  { label: 'Pending', icon: Clock, color: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-500/20' },
  { label: 'Productivity', icon: TrendingUp, color: 'from-violet-500 to-purple-500', shadow: 'shadow-violet-500/20' },
];

export function Dashboard() {
  const { tasks, activities, getTodayTasks } = useTasks();
  const { goals } = useGoals();
  const { user } = useAuth();
  const firstName = firstNameOf(user?.name);
  const greeting = getGreeting();
  const todayTasks = getTodayTasks();

  const totalTasks = tasks.filter(t => !t.archived).length;
  const completedTasks = tasks.filter(t => t.status === 'completed' && !t.archived).length;
  const pendingTasks = totalTasks - completedTasks;
  const productivity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const streak = useMemo(() => {
    let count = 0;
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const hasActivity = activities.some(a =>
        a.timestamp.split('T')[0] === dateStr && a.type === 'completed'
      );
      if (hasActivity) count++;
      else break;
    }
    return count;
  }, [activities]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Here's your productivity overview
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200/50 dark:border-amber-700/30">
          <Zap size={16} className="text-amber-500" />
          <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
            {streak} day streak
          </span>
        </div>
      </div>

      {/* Welcome Card */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-accent-700 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <h2 className="text-xl font-semibold">{greeting.text}, {firstName}! {greeting.emoji}</h2>
              <p className="text-primary-100 text-sm">{format(new Date(), 'EEEE, MMMM d, yyyy')} · {greeting.subtitle}</p>
              <p className="text-primary-200 text-sm italic mt-2">"{quote.text}"</p>
              <p className="text-primary-300 text-xs">— {quote.author}</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
              <Target size={18} />
              <span className="text-sm font-medium">Score: {productivity}%</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const values = [totalTasks, completedTasks, pendingTasks, productivity];
          const value = values[index];
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card hover className="relative overflow-hidden group">
                <div className={cn(
                  'absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br',
                  stat.color
                )} style={{ opacity: 0.03 }} />
                <div className="relative z-10">
                  <div className={cn(
                    'w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center mb-3 shadow-lg',
                    stat.color,
                    stat.shadow
                  )}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <motion.p
                    key={value}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    className="text-2xl font-bold text-gray-900 dark:text-white"
                  >
                    {stat.label === 'Productivity' ? `${value}%` : value}
                  </motion.p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{stat.label}</p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts & Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Progress Chart */}
        <Card className="lg:col-span-2">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Weekly Progress</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="tasksGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    backgroundColor: 'rgba(255,255,255,0.9)',
                    backdropFilter: 'blur(8px)',
                  }}
                />
                <Area type="monotone" dataKey="tasks" stroke="#6366f1" strokeWidth={2} fill="url(#tasksGrad)" />
                <Area type="monotone" dataKey="completed" stroke="#7c3aed" strokeWidth={2} fill="url(#completedGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Today's Tasks */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">Today's Tasks</h3>
            <Badge variant="primary">{todayTasks.length} tasks</Badge>
          </div>
          <div className="space-y-3">
            {todayTasks.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 size={32} className="mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                <p className="text-sm text-gray-400">No tasks for today</p>
              </div>
            ) : (
              todayTasks.slice(0, 5).map(task => (
                <motion.div
                  key={task.id}
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 group"
                >
                  <div className={cn(
                    'w-2 h-2 rounded-full flex-shrink-0',
                    task.priority === 'critical' && 'bg-red-500',
                    task.priority === 'high' && 'bg-orange-500',
                    task.priority === 'medium' && 'bg-amber-500',
                    task.priority === 'low' && 'bg-blue-500',
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      'text-sm font-medium truncate',
                      task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'
                    )}>
                      {task.title}
                    </p>
                    <p className="text-xs text-gray-400">{task.time || 'No time set'}</p>
                  </div>
                  <Badge variant={task.priority === 'critical' ? 'danger' : task.priority === 'high' ? 'warning' : 'default'} size="sm">
                    {task.priority}
                  </Badge>
                </motion.div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
          <div className="space-y-0">
            {activities.slice(0, 6).map((activity) => (
              <div key={activity.id} className="flex gap-3 py-2.5 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5',
                  activity.type === 'completed' && 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600',
                  activity.type === 'created' && 'bg-primary-100 dark:bg-primary-900/30 text-primary-600',
                  activity.type === 'edited' && 'bg-amber-100 dark:bg-amber-900/30 text-amber-600',
                  activity.type === 'deleted' && 'bg-red-100 dark:bg-red-900/30 text-red-600',
                )}>
                  {activity.type === 'completed' ? <CheckCircle2 size={14} /> :
                   activity.type === 'created' ? <ListTodo size={14} /> :
                   activity.type === 'edited' ? <ArrowRight size={14} /> :
                   <AlertCircle size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 dark:text-gray-300 truncate">
                    <span className="font-medium">{activity.type === 'completed' ? 'Completed' :
                      activity.type === 'created' ? 'Created' :
                      activity.type === 'edited' ? 'Edited' : 'Deleted'}</span>
                    {' '}{activity.taskTitle}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
            {activities.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No recent activity</p>
            )}
          </div>
        </Card>

        {/* AI Suggestions */}
        <Card className="bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-950/30 dark:to-accent-950/30 border-primary-100 dark:border-primary-900/30">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={18} className="text-primary-600 dark:text-primary-400" />
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">AI Suggestions</h3>
          </div>
          <div className="space-y-3">
            {aiSuggestions.map((suggestion, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex gap-3 p-3 rounded-xl bg-white/60 dark:bg-gray-800/40 backdrop-blur-sm border border-white/50 dark:border-gray-700/30"
              >
                <div className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                  suggestion.type === 'priority' && 'bg-red-100 dark:bg-red-900/30 text-red-500',
                  suggestion.type === 'order' && 'bg-blue-100 dark:bg-blue-900/30 text-blue-500',
                  suggestion.type === 'tip' && 'bg-amber-100 dark:bg-amber-900/30 text-amber-500',
                  suggestion.type === 'estimate' && 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500',
                )}>
                  <Sparkles size={14} />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{suggestion.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>

        {/* Quick Goals */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Active Goals</h3>
          <div className="space-y-4">
            {goals.slice(0, 3).map(goal => (
              <div key={goal.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">{goal.title}</p>
                  <span className="text-xs text-gray-400 ml-2">{goal.progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500"
                  />
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Calendar size={10} className="text-gray-400" />
                  <span className="text-[10px] text-gray-400">
                    {formatDistanceToNow(new Date(goal.deadline), { addSuffix: true })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}
