interface SubjectCardProps {
  name: string;
  icon: string;
  color: string;
  level: number;
  progress: number;
  onClick?: () => void;
}

export function SubjectCard({ name, icon, color, level, progress, onClick }: SubjectCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 text-blue-500',
    green: 'bg-green-50 dark:bg-green-900 dark:bg-opacity-20 text-green-500',
    purple: 'bg-purple-50 dark:bg-purple-900 dark:bg-opacity-20 text-purple-500',
    orange: 'bg-orange-50 dark:bg-orange-900 dark:bg-opacity-20 text-orange-500',
  };

  const progressClasses = {
    blue: 'bg-blue-200 dark:bg-blue-800',
    green: 'bg-green-200 dark:bg-green-800',
    purple: 'bg-purple-200 dark:bg-purple-800',
    orange: 'bg-orange-200 dark:bg-orange-800',
  };

  const fillClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  const levelClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  return (
    <div
      className={`subject-card p-4 rounded-xl ${colorClasses[color]} cursor-pointer`}
      onClick={onClick}
      data-testid={`subject-card-${name.toLowerCase()}`}
    >
      <div className="flex items-center justify-between mb-2">
        <i className={`fas ${icon} text-2xl`} />
        <span className={`text-xs text-white px-2 py-1 rounded-full ${levelClasses[color]}`}>
          Level {level}
        </span>
      </div>
      <h3 className="font-semibold text-gray-800 dark:text-white mb-2">{name}</h3>
      <div className={`rounded-full h-2 ${progressClasses[color]}`}>
        <div 
          className={`h-2 rounded-full ${fillClasses[color]}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
        {progress}% complete
      </p>
    </div>
  );
}
