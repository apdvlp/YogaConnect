import React from 'react';
import { RefreshCw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center p-6 text-center">
          <div className="bg-white rounded-3xl p-8 max-w-md border border-[#e2ece5] shadow-xl space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-[#3d5a48] rounded-full flex items-center justify-center mx-auto">
              <RefreshCw className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-[#2d4335]">Application Refresh Required</h1>
            <p className="text-xs text-gray-500 leading-relaxed">
              We detected a quick browser state update. Click below to reload and sync the application.
            </p>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = '/';
              }}
              className="px-6 py-2.5 bg-[#3d5a48] hover:bg-[#2d4335] text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-sm w-full"
            >
              Reset Cache & Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
