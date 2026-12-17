import { useState, useMemo } from 'react';
import { useTasks } from '@/context/TaskContext';
import type { Task } from '@/data/initialData';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, SlidersHorizontal, CheckCircle2, Circle, Trash2,
  Copy, Archive, Clock, CalendarDays, Edit3, ListTodo, LayoutGrid,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { format } from 'date-fns';

const priorityOptions = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

const categoryOptions = [
  { value: 'work', label: 'Work' },
  { value: 'study', label: 'Study' },
  { value: 'personal', label: 'Personal' },
  { value: 'health', label: 'Health' },
  { value: 'finance', label: 'Finance' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'custom', label: 'Custom' },
];

const statusOptions = [
  { value: 'todo', label: 'Todo' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'due-date', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title A-Z' },
];

const priorityColors: Record<string, string> = {
  critical: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-amber-500',
  low: 'bg-blue-500',
};

const priorityBadge: Record<string, 'danger' | 'warning' | 'default' | 'info'> = {
  critical: 'danger',
  high: 'warning',
  medium: 'default',
  low: 'info',
};

const categoryColors: Record<string, string> = {
  work: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300',
  study: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  personal: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  health: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  finance: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  shopping: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  custom: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
};

interface TaskForm {
  title: string;
  description: string;
  priority: Task['priority'];
  category: Task['category'];
  dueDate: string;
  time: string;
  status: Task['status'];
  estimatedDuration: number;
  tags: string;
  notes: string;
}

const defaultForm: TaskForm = {
  title: '',
  description: '',
  priority: 'medium',
  category: 'work',
  dueDate: '',
  time: '',
  status: 'todo',
  estimatedDuration: 60,
  tags: '',
  notes: '',
};

export function Tasks() {
  const { tasks, addTask, updateTask, deleteTask, duplicateTask, archiveTask, toggleTaskStatus } = useTasks();
  const [view, setView] = useState<'list' | 'grid'>('list');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [form, setForm] = useState<TaskForm>(defaultForm);

  const filteredTasks = useMemo(() => {
    let result = tasks.filter(t => !t.archived);

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }
    if (filterStatus !== 'all') result = result.filter(t => t.status === filterStatus);
    if (filterPriority !== 'all') result = result.filter(t => t.priority === filterPriority);
    if (filterCategory !== 'all') result = result.filter(t => t.category === filterCategory);

    result.sort((a, b) => {
      switch (sortBy) {
        case 'oldest': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'due-date': return (a.dueDate || '').localeCompare(b.dueDate || '');
        case 'priority': {
          const order = { critical: 0, high: 1, medium: 2, low: 3 };
          return (order[a.priority] || 0) - (order[b.priority] || 0);
        }
        case 'title': return a.title.localeCompare(b.title);
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [tasks, search, filterStatus, filterPriority, filterCategory, sortBy]);

  const openCreate = () => {
    setEditingTask(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEdit = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    setEditingTask(taskId);
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      category: task.category,
      dueDate: task.dueDate,
      time: task.time,
      status: task.status,
      estimatedDuration: task.estimatedDuration,
      tags: task.tags.join(', '),
      notes: task.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const taskData = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      category: form.category,
      dueDate: form.dueDate,
      time: form.time,
      status: form.status,
      estimatedDuration: form.estimatedDuration,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      notes: form.notes.trim(),
    };

    if (editingTask) {
      updateTask(editingTask, taskData);
    } else {
      addTask(taskData);
    }
    setModalOpen(false);
    setForm(defaultForm);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Tasks</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {filteredTasks.length} tasks • {tasks.filter(t => t.status === 'completed' && !t.archived).length} completed
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-700 p-0.5 bg-white dark:bg-gray-800">
            <button
              onClick={() => setView('list')}
              className={cn('p-1.5 rounded-lg transition-all', view === 'list' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600' : 'text-gray-400 hover:text-gray-600')}
            >
              <ListTodo size={16} />
            </button>
            <button
              onClick={() => setView('grid')}
              className={cn('p-1.5 rounded-lg transition-all', view === 'grid' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600' : 'text-gray-400 hover:text-gray-600')}
            >
              <LayoutGrid size={16} />
            </button>
          </div>
          <Button onClick={openCreate} icon={<Plus size={16} />}>
            New Task
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <Card padding="md">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            />
          </div>
          <div className="flex gap-2">
            <Select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              options={[{ value: 'all', label: 'All Status' }, ...statusOptions]}
              className="w-[140px]"
            />
            <Select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              options={[{ value: 'all', label: 'All Priority' }, ...priorityOptions]}
              className="w-[140px]"
            />
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={sortOptions}
              className="w-[140px]"
            />
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                'p-2.5 rounded-xl border transition-all',
                showFilters
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/30 text-primary-600'
                  : 'border-gray-200 dark:border-gray-700 text-gray-400 hover:text-gray-600'
              )}
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex gap-3 pt-3 border-t border-gray-100 dark:border-gray-700 mt-3">
                <Select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  options={[{ value: 'all', label: 'All Categories' }, ...categoryOptions]}
                  className="w-[160px]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Task List/Grid */}
      {filteredTasks.length === 0 ? (
        <Card className="text-center py-16">
          <div className="max-w-sm mx-auto">
            <CheckCircle2 size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No tasks found</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              {search ? 'Try adjusting your search or filters' : 'Create your first task to get started'}
            </p>
            {!search && <Button onClick={openCreate} icon={<Plus size={16} />}>Create Task</Button>}
          </div>
        </Card>
      ) : view === 'list' ? (
        <div className="space-y-2">
          {filteredTasks.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              <Card padding="sm" hover className="group">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleTaskStatus(task.id)}
                    className="flex-shrink-0"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 size={20} className="text-emerald-500" />
                    ) : (
                      <Circle size={20} className="text-gray-300 dark:text-gray-600 group-hover:text-primary-400 transition-colors" />
                    )}
                  </button>

                  <div className={cn('w-0.5 h-8 rounded-full flex-shrink-0', priorityColors[task.priority])} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        'text-sm font-medium truncate',
                        task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'
                      )}>
                        {task.title}
                      </span>
                      <Badge variant={priorityBadge[task.priority]} size="sm">{task.priority}</Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className={cn('text-xs px-1.5 py-0.5 rounded-md', categoryColors[task.category])}>
                        {task.category}
                      </span>
                      {task.dueDate && (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <CalendarDays size={10} />
                          {format(new Date(task.dueDate), 'MMM d')}
                        </span>
                      )}
                      {task.time && (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock size={10} />
                          {task.time}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(task.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-all"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => duplicateTask(task.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-all"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      onClick={() => archiveTask(task.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-all"
                    >
                      <Archive size={14} />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
            >
              <Card hover className="h-full">
                <div className="flex items-start justify-between mb-3">
                  <button onClick={() => toggleTaskStatus(task.id)} className="mt-0.5">
                    {task.status === 'completed' ? (
                      <CheckCircle2 size={18} className="text-emerald-500" />
                    ) : (
                      <Circle size={18} className="text-gray-300 dark:text-gray-600" />
                    )}
                  </button>
                  <Badge variant={priorityBadge[task.priority]} size="sm">{task.priority}</Badge>
                </div>

                <h3 className={cn(
                  'text-sm font-semibold mb-1',
                  task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'
                )}>
                  {task.title}
                </h3>
                {task.description && (
                  <p className="text-xs text-gray-400 line-clamp-2 mb-3">{task.description}</p>
                )}

                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className={cn('text-[10px] px-1.5 py-0.5 rounded-md font-medium', categoryColors[task.category])}>
                    {task.category}
                  </span>
                  {task.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50 dark:border-gray-700/50">
                  <div className="flex items-center gap-2">
                    {task.dueDate && (
                      <span className="flex items-center gap-1 text-[10px] text-gray-400">
                        <CalendarDays size={10} />
                        {format(new Date(task.dueDate), 'MMM d')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(task.id)} className="p-1 rounded text-gray-300 hover:text-gray-600 dark:hover:text-gray-300">
                      <Edit3 size={12} />
                    </button>
                    <button onClick={() => duplicateTask(task.id)} className="p-1 rounded text-gray-300 hover:text-blue-500">
                      <Copy size={12} />
                    </button>
                    <button onClick={() => archiveTask(task.id)} className="p-1 rounded text-gray-300 hover:text-amber-500">
                      <Archive size={12} />
                    </button>
                    <button onClick={() => deleteTask(task.id)} className="p-1 rounded text-gray-300 hover:text-red-500">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            placeholder="Enter task title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea
              placeholder="Enter task description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/80 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as Task['priority'] })}
              options={priorityOptions}
            />
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as Task['category'] })}
              options={categoryOptions}
            />
            <Input
              label="Due Date"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
            <Input
              label="Time"
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as Task['status'] })}
              options={statusOptions}
            />
            <Input
              label="Estimated Duration (min)"
              type="number"
              value={form.estimatedDuration}
              onChange={(e) => setForm({ ...form, estimatedDuration: parseInt(e.target.value) || 0 })}
            />
          </div>
          <Input
            label="Tags (comma separated)"
            placeholder="design, frontend, urgent"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Notes</label>
            <textarea
              placeholder="Additional notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/80 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">
              {editingTask ? 'Update Task' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
