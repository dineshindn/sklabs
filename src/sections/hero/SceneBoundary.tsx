import { Component, type ReactNode } from 'react';

/** If the 3D scene fails to load or run, drop it and leave the still image in place. */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
