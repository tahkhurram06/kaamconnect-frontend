import { Component } from 'react';
import * as Sentry from '@sentry/react';
import { AppProvider } from './context/AppContext.jsx';
import { UIProvider } from './context/UIContext.jsx';

class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(e) {
    console.error('App crashed:', e);
    Sentry.captureException(e);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-screen place-items-center bg-paper p-6 text-center">
        <div className="card max-w-md">
          <h1 className="text-xl font-extrabold">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted">The page hit an unexpected error. Reload, or clear the saved data if the problem continues.</p>
          <div className="mt-4 flex justify-center gap-2">
            <button className="btn btn-primary" onClick={() => window.location.reload()}>Reload</button>
            <button className="btn btn-outline" onClick={() => { localStorage.clear(); window.location.href = '/'; }}>Clear saved data</button>
          </div>
        </div>
      </div>
    );
  }
}

export default function Providers({ children }) {
  return <Boundary><UIProvider><AppProvider>{children}</AppProvider></UIProvider></Boundary>;
}
