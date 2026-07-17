export default function Card({ children, className = '', padding = 'p-6', ...props }) {
  return (
    <div 
      className={`bg-white/80 backdrop-blur-xl border border-white/60 rounded-2xl shadow-soft transition-all duration-300 hover:shadow-glow hover:-translate-y-1 ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
