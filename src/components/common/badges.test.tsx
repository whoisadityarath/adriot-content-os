import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlatformBadge, StagePill } from './badges';
import { EmptyState } from './states';

describe('common components', () => {
  it('renders platform and stage labels', () => {
    render(
      <>
        <PlatformBadge platform="youtube" full />
        <StagePill stage="awaiting_approval" />
      </>,
    );
    expect(screen.getByText('YouTube')).toBeInTheDocument();
    expect(screen.getByText('Awaiting Approval')).toBeInTheDocument();
  });

  it('renders an empty state', () => {
    render(<EmptyState title="Nothing here" description="Add something." />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});
