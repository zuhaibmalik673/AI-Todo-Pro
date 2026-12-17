import { useState } from 'react';
import { useGoals } from '@/context/GoalContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { motion } from 'framer-motion';
import {
  Target, Plus, Trash2, CheckCircle2, Circle,
  Clock, Edit3,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { format } from 'date-fns';

const goalColors = [
  '#7c3aed', '#6366f1', '#3b82f6', '#06b6d4',
  '#10b981', '#84cc16', '#f59e0b', '#ef4444',
  '#ec4899', '#8b5cf6',
];

interface GoalForm {
  title: string;
  description: string;
  deadline: string;
  color: string;
  icon: string;
}

const defaultForm: GoalForm = {
  title: '',
  description: '',
  deadline: '',
  color: '#7c3aed',
  icon: 'target',
};

export function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal, toggleMilestone } = useGoals();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<string | null>(null);
  const [form, setForm] = useState<GoalForm>(defaultForm);
  const [newMilestone, setNewMilestone] = useState('');

  const openCreate = () => {
    setEditingGoal(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEdit = (goalId: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;
    setEditingGoal(goalId);
    setForm({
      title: goal.title,
      description: goal.description,
      deadline: goal.deadline,
      color: goal.color,
      icon: goal.icon,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (editingGoal) {
      updateGoal(editingGoal, {
        title: form.title.trim(),
        description: form.description.trim(),
        deadline: form.deadline,
        color: form.color,
        icon: form.icon,
      });
    } else {
      addGoal({
        title: form.title.trim(),
        description: form.description.trim(),
        deadline: form.deadline,
        color: form.color,
        icon: form.icon,
        progress: 0,
        milestones: [],
      });
    }
    setModalOpen(false);
    setForm(defaultForm);
  };

  const addMilestone = (goalId: string) => {
    if (!newMilestone.trim()) return;
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;
    const milestone = {
      id: Date.now().toString(),
      title: newMilestone.trim(),
      completed: false,
    };
    updateGoal(goalId, {
      milestones: [...goal.milestones, milestone],
      progress: Math.round((goal.milestones.filter(m => m.completed).length / (goal.milestones.length + 1)) * 100),
    });
    setNewMilestone('');
  };

  const remainingDays = (deadline: string) => {
    const diff = new Date(deadline).getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diff / 86400000));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Goals</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {goals.length} goals • Track your long-term objectives
          </p>
        </div>
        <Button onClick={openCreate} icon={<Plus size={16} />}>
          New Goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <Card className="text-center py-16">
          <Target size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No goals yet</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Set your first goal and start achieving!</p>
          <Button onClick={openCreate} icon={<Plus size={16} />}>Create Goal</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((goal, index) => (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="overflow-hidden">
                {/* Header with color */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg shadow-lg"
                    style={{ backgroundColor: goal.color }}
                  >
                    <Target size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{goal.title}</h3>
                    <p className="text-xs text-gray-400 truncate">{goal.description}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(goal.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-all"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Circular Progress */}
                <div className="flex items-center gap-6 mb-4">
                  <div className="relative w-20 h-20 flex-shrink-0">
                    <svg className="w-20 h-20 transform -rotate-90">
                      <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="6"
                        className="text-gray-100 dark:text-gray-700" />
                      <motion.circle
                        cx="40" cy="40" r="34" fill="none" strokeWidth="6"
                        strokeLinecap="round"
                        initial={{ strokeDasharray: 213.6, strokeDashoffset: 213.6 }}
                        animate={{ strokeDashoffset: 213.6 - (213.6 * goal.progress) / 100 }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                        style={{ stroke: goal.color, strokeDasharray: 213.6 }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold" style={{ color: goal.color }}>{goal.progress}%</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Deadline</span>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                        {format(new Date(goal.deadline), 'MMM d, yyyy')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Remaining</span>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                        <Clock size={10} />
                        {remainingDays(goal.deadline)} days
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Milestones</span>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                        {goal.milestones.filter(m => m.completed).length}/{goal.milestones.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden mb-4">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full rounded-full transition-all"
                    style={{ backgroundColor: goal.color }}
                  />
                </div>

                {/* Milestones */}
                <div className="space-y-1.5 mb-3">
                  {goal.milestones.map(milestone => (
                    <div
                      key={milestone.id}
                      className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer group"
                      onClick={() => toggleMilestone(goal.id, milestone.id)}
                    >
                      {milestone.completed ? (
                        <CheckCircle2 size={14} className="text-emerald-500 flex-shrink-0" />
                      ) : (
                        <Circle size={14} className="text-gray-300 dark:text-gray-600 flex-shrink-0 group-hover:text-primary-400" />
                      )}
                      <span className={cn(
                        'text-xs',
                        milestone.completed
                          ? 'line-through text-gray-400'
                          : 'text-gray-600 dark:text-gray-400'
                      )}>
                        {milestone.title}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Add Milestone */}
                <div className="flex gap-2 pt-2 border-t border-gray-50 dark:border-gray-700/50">
                  <input
                    type="text"
                    placeholder="Add milestone..."
                    value={newMilestone}
                    onChange={(e) => setNewMilestone(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addMilestone(goal.id)}
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-primary-500/30"
                  />
                  <button
                    onClick={() => addMilestone(goal.id)}
                    className="px-2 py-1.5 text-xs font-medium rounded-lg bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-950/50 transition-all"
                  >
                    Add
                  </button>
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
        title={editingGoal ? 'Edit Goal' : 'Create New Goal'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            placeholder="Enter goal title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea
              placeholder="Describe your goal..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/80 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-none"
            />
          </div>
          <Input
            label="Deadline"
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
            <div className="flex gap-2">
              {goalColors.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm({ ...form, color })}
                  className={cn(
                    'w-8 h-8 rounded-xl transition-all',
                    form.color === color && 'ring-2 ring-offset-2 ring-primary-500 scale-110'
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingGoal ? 'Update Goal' : 'Create Goal'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
