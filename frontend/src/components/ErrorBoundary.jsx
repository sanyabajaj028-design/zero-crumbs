import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an exception:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-red-50 flex flex-col items-center p-8 text-red-900 absolute inset-0 z-[99999] overflow-y-auto">
          <h1 className="text-3xl font-black mb-4 flex items-center gap-3">
            <span className="bg-red-600 text-white px-3 py-1 rounded text-lg uppercase tracking-widest">System Panic</span>
            React UI Crash
          </h1>
          <p className="mb-6 font-medium">A core exception occurred while rendering the DOM. The tree was unmounted to prevent corruption.</p>
          
          <div className="w-full max-w-5xl bg-white p-6 rounded-xl border border-red-200 shadow-sm text-left font-mono text-sm overflow-x-auto">
            <div className="font-bold text-red-600 border-b border-red-100 pb-2 mb-2">Error Stack:</div>
            {this.state.error && this.state.error.toString()}
            
            <div className="font-bold text-surface-600 border-b border-surface-100 pb-2 mb-2 mt-6">Component Tree:</div>
            <pre className="text-surface-700 whitespace-pre-wrap">{this.state.errorInfo && this.state.errorInfo.componentStack}</pre>
          </div>
          
          <button 
             onClick={() => { localStorage.removeItem('userRole'); localStorage.removeItem('userType'); window.location.href = '/login'; }} 
             className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold mt-8 shadow-sm transition-colors"
          >
             Clear Session & Reboot
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
