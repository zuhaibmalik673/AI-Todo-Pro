// Time-aware greeting helper — shared across Header & Dashboard

export interface Greeting {
  text: string;      // e.g. "Good morning"
  emoji: string;     // e.g. "☀️"
  subtitle: string;  // motivational sub-line
}

export function getGreeting(date: Date = new Date()): Greeting {
  const hour = date.getHours();

  if (hour >= 5 && hour < 12) {
    return {
      text: 'Good morning',
      emoji: '☀️',
      subtitle: 'Let’s make today productive.',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      text: 'Good afternoon',
      emoji: '🌤️',
      subtitle: 'Keep the momentum going.',
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      text: 'Good evening',
      emoji: '🌆',
      subtitle: 'Wrap up strong today.',
    };
  }
  return {
    text: 'Working late',
    emoji: '🌙',
    subtitle: 'Don’t forget to rest.',
  };
}

// First name from a full name
export function firstNameOf(name?: string): string {
  if (!name) return 'there';
  return name.trim().split(/\s+/)[0];
}
