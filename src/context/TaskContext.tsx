import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { type Task, defaultTasks, type Activity } from '@/data/initialData';

interface TaskContextType {
  tasks: Task[];
  activities: Activity[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'archived'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  duplicateTask: (id: string) => void;
  archiveTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  reorderTasks: (tasks: Task[]) => void;
  getTaskById: (id: string) => Task | undefined;
  getTodayTasks: () => Task[];
  getCompletedTodayTasks: () => Task[];
  bulkArchive: (ids: string[]) => void;
  bulkDelete: (ids: string[]) => void;
  bulkStatusChange: (ids: string[], status: Task['status']) => void;
  importTasks: (tasks: Task[]) => void;
  exportTasks: () => Task[];
  clearAllTasks: () => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      try { return JSON.parse(saved); } catch { return defaultTasks; }
    }
    return defaultTasks;
  });

  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('activities');
    if (saved) {
      try { return JSON.parse(saved); } catch { return []; }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('activities', JSON.stringify(activities));
  }, [activities]);

  const addActivity = useCallback((type: Activity['type'], taskId: string, taskTitle: string) => {
    const activity: Activity = {
      id: Date.now().toString(),
      type,
      taskId,
      taskTitle,
      timestamp: new Date().toISOString(),
    };
    setActivities(prev => [activity, ...prev].slice(0, 100));
  }, []);

  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'archived'>) => {
    const now = new Date().toISOString();
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString(),
      archived: false,
      createdAt: now,
      updatedAt: now,
    };
    setTasks(prev => [newTask, ...prev]);
    addActivity('created', newTask.id, newTask.title);
  }, [addActivity]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        const updated = { ...task, ...updates, updatedAt: new Date().toISOString() };
        if (updates.status === 'completed' && task.status !== 'completed') {
          addActivity('completed', id, task.title);
        } else if (updates.title && updates.title !== task.title) {
          addActivity('edited', id, task.title);
        }
        return updated;
      }
      return task;
    }));
  }, [addActivity]);

  const deleteTask = useCallback((id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      addActivity('deleted', id, task.title);
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  }, [tasks, addActivity]);

  const duplicateTask = useCallback((id: string) => {
    const original = tasks.find(t => t.id === id);
    if (original) {
      const now = new Date().toISOString();
      const dup: Task = {
        ...original,
        id: Date.now().toString(),
        title: `${original.title} (Copy)`,
        createdAt: now,
        updatedAt: now,
        status: 'todo',
      };
      setTasks(prev => [dup, ...prev]);
      addActivity('created', dup.id, dup.title);
    }
  }, [tasks, addActivity]);

  const archiveTask = useCallback((id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        addActivity('archived', id, t.title);
        return { ...t, archived: !t.archived, updatedAt: new Date().toISOString() };
      }
      return t;
    }));
  }, [addActivity]);

  const toggleTaskStatus = useCallback((id: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        const newStatus = task.status === 'completed' ? 'todo' : 'completed';
        if (newStatus === 'completed') {
          addActivity('completed', id, task.title);
        }
        return { ...task, status: newStatus as Task['status'], updatedAt: new Date().toISOString() };
      }
      return task;
    }));
  }, [addActivity]);

  const reorderTasks = useCallback((newTasks: Task[]) => {
    setTasks(newTasks);
  }, []);

  const getTaskById = useCallback((id: string) => {
    return tasks.find(t => t.id === id);
  }, [tasks]);

  const getTodayTasks = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    return tasks.filter(t => t.dueDate === today && !t.archived);
  }, [tasks]);

  const getCompletedTodayTasks = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    return tasks.filter(t => {
      if (t.status !== 'completed' || t.archived) return false;
      return t.updatedAt?.split('T')[0] === today;
    });
  }, [tasks]);

  const bulkArchive = useCallback((ids: string[]) => {
    setTasks(prev => prev.map(t => ids.includes(t.id) ? { ...t, archived: !t.archived, updatedAt: new Date().toISOString() } : t));
  }, []);

  const bulkDelete = useCallback((ids: string[]) => {
    setTasks(prev => prev.filter(t => !ids.includes(t.id)));
  }, []);

  const bulkStatusChange = useCallback((ids: string[], status: Task['status']) => {
    setTasks(prev => prev.map(t => ids.includes(t.id) ? { ...t, status, updatedAt: new Date().toISOString() } : t));
  }, []);

  const importTasks = useCallback((imported: Task[]) => {
    setTasks(prev => [...imported, ...prev]);
  }, []);

  const exportTasks = useCallback(() => tasks, [tasks]);

  const clearAllTasks = useCallback(() => {
    setTasks([]);
    setActivities([]);
  }, []);

  return (
    <TaskContext.Provider value={{
      tasks, activities,
      addTask, updateTask, deleteTask, duplicateTask, archiveTask,
      toggleTaskStatus, reorderTasks, getTaskById, getTodayTasks,
      getCompletedTodayTasks, bulkArchive, bulkDelete, bulkStatusChange,
      importTasks, exportTasks, clearAllTasks,
    }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used within TaskProvider');
  return context;
}
