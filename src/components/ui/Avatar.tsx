import { getInitials } from '@/context/AuthContext';
import { cn } from '@/utils/cn';

interface AvatarProps {
  name: string;
  avatar?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-16 h-16 text-xl',
};

export function Avatar({ name, avatar, size = 'md', className }: AvatarProps) {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className={cn('rounded-xl object-cover shadow-lg', sizes[size], className)}
      />
    );
  }

  return (
    <div className={cn(
      'rounded-xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center text-white font-bold shadow-lg shadow-primary-500/20',
      sizes[size],
      className
    )}>
      {getInitials(name)}
    </div>
  );
}
