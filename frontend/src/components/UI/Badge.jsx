export default function Badge({ 
  children, 
  variant = 'success', 
  className = '' 
}) {
  const variants = {
    success: 'bg-primary-100 text-primary-700 border border-primary-200',
    warning: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
    danger: 'bg-red-100 text-red-700 border border-red-200',
    info: 'bg-blue-100 text-blue-700 border border-blue-200',
    neutral: 'bg-surface-100 text-surface-600 border border-surface-200',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
