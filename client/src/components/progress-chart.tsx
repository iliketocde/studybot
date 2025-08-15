interface ProgressChartProps {
  data: number[];
  labels: string[];
  height?: number;
}

export function ProgressChart({ data, labels, height = 80 }: ProgressChartProps) {
  const maxValue = Math.max(...data, 1);
  
  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between" style={{ height: `${height}px` }}>
        {data.map((value, index) => {
          const barHeight = (value / maxValue) * height;
          const intensity = Math.round((value / maxValue) * 500) + 200;
          
          return (
            <div
              key={index}
              className={`w-8 rounded-t transition-all duration-500 bg-primary`}
              style={{ 
                height: `${barHeight}px`,
                opacity: 0.3 + (value / maxValue) * 0.7
              }}
              data-testid={`chart-bar-${index}`}
            />
          );
        })}
      </div>
      
      {labels && (
        <div className="flex justify-between text-xs text-gray-500">
          {labels.map((label, index) => (
            <span key={index} className="text-center" style={{ width: '32px' }}>
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
