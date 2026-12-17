import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, Bell, Repeat, Sparkles } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday } from 'date-fns';

export function Calendar() {
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPadding = getDay(monthStart); // 0 = Sunday

  const upcomingFeatures = [
    { icon: CalendarIcon, title: 'Monthly & Weekly Views', desc: 'Visualize all your tasks across time' },
    { icon: Clock, title: 'Time Blocking', desc: 'Drag tasks onto your calendar to schedule focus time' },
    { icon: Bell, title: 'Smart Reminders', desc: 'Get notified before deadlines and events' },
    { icon: Repeat, title: 'Recurring Events', desc: 'Set up daily, weekly, or custom repeating tasks' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Calendar</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Plan and schedule your tasks visually
        </p>
      </div>

      {/* Coming Soon Banner */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-accent-700 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
            <CalendarIcon size={26} className="text-white" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm mb-2">
              <Sparkles size={12} />
              <span className="text-xs font-medium">Coming Soon</span>
            </div>
            <h2 className="text-xl font-semibold">Calendar view is on the way!</h2>
            <p className="text-primary-100 text-sm mt-0.5">
              We're building a beautiful calendar to help you schedule tasks and manage your time.
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Preview Calendar (non-interactive) */}
        <Card className="lg:col-span-2 relative">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              {format(today, 'MMMM yyyy')}
            </h3>
            <span className="text-xs px-2 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 font-medium">
              Preview
            </span>
          </div>

          {/* Weekday labels */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startPadding }).map((_, i) => (
              <div key={`pad-${i}`} />
            ))}
            {days.map((day, i) => (
              <motion.div
                key={day.toISOString()}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.008 }}
                className={`aspect-square flex items-center justify-center rounded-xl text-sm transition-colors ${
                  isToday(day)
                    ? 'bg-gradient-to-br from-primary-500 to-accent-600 text-white font-semibold shadow-lg shadow-primary-500/20'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                }`}
              >
                {format(day, 'd')}
              </motion.div>
            ))}
          </div>

          {/* Blur overlay to indicate disabled */}
          <div className="absolute inset-0 rounded-2xl bg-white/40 dark:bg-gray-900/40 backdrop-blur-[1px] flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <span className="px-4 py-2 rounded-xl bg-gray-900/80 text-white text-sm font-medium">
              Interactive calendar coming soon
            </span>
          </div>
        </Card>

        {/* Upcoming features */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">What's Coming</h3>
          <div className="space-y-4">
            {upcomingFeatures.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.1 }}
                  className="flex gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-950/30 flex items-center justify-center flex-shrink-0">
                    <Icon size={16} className="text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{feature.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{feature.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
