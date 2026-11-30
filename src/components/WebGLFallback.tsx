import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function WebGLFallback() {
  return (
    <div className="webgl-fallback" aria-hidden="true">
      <div className="fallback-nebula-one" />
      <div className="fallback-nebula-two" />
      <div className="fallback-flower-emblem">
        <svg viewBox="0 0 240 240" className="fallback-flower-svg">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path
              key={deg}
              d="M120 120 C90 75, 94 30, 120 14 C146 30, 150 75, 120 120 Z"
              fill="rgba(200, 182, 255, 0.1)"
              stroke="rgba(231, 223, 240, 0.42)"
              strokeWidth="1"
              transform={`rotate(${deg} 120 120)`}
            />
          ))}
          <circle cx="120" cy="120" r="10" fill="#faf7ff" opacity="0.85" />
          <circle cx="120" cy="120" r="88" fill="none" stroke="rgba(242,191,216,0.22)" strokeWidth="0.7" />
        </svg>
      </div>
    </div>
  );
}
