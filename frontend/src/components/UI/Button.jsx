export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-200 rounded-lg outline-none focus:ring-2 focus:ring-offset-1";
  
  const variants = {
    primary: "bg-primary-500 text-white hover:bg-primary-600 focus:ring-primary-500 shadow-sm hover:shadow-glow",
    secondary: "bg-surface-100 text-surface-700 hover:bg-surface-200 focus:ring-surface-300 border border-surface-200",
    outline: "bg-transparent text-primary-600 border border-primary-500 hover:bg-primary-50 focus:ring-primary-500",
    ghost: "bg-transparent text-surface-600 hover:bg-surface-100 hover:text-surface-900 focus:ring-surface-200",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg leading-6",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
