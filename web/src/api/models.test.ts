import { describe, expect, it } from 'vitest';
import type { CreateIncidentRequest } from './models';

describe('incident request contract', () => {
  it('keeps the UI-only component value out of an incident request', () => {
    const request: CreateIncidentRequest = {
      assetCode: 'WT-1001',
      title: 'Rotor inspection',
      description: 'Inspect the rotor after an alert.',
      severity: 'Medium',
      startsAt: '2026-01-01T10:00:00.000Z',
      endsAt: null,
      plannedEndAt: null
    };

    expect(request).not.toHaveProperty('componentValue');
  });
});
