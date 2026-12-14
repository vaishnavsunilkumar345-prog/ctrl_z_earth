import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class GlobeErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Globe failed to render:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#050811]">
          <div className="max-w-md rounded-2xl border border-white/10 bg-slate-950/80 p-8 text-center">
            <p className="text-lg font-semibold text-cyan-300">Globe unavailable</p>
            <p className="mt-2 text-sm text-slate-400">
              The 3D Earth could not load in this environment. All simulation features remain
              available below.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
