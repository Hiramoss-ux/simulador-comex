import { describe, expect, it } from 'vitest';
import { generateNotifications } from './notificationService';

describe('notificationService', () => {
  it('shows an onboarding notification when there is no active operation', () => {
    expect(generateNotifications(null)).toEqual([
      expect.objectContaining({
        id: 'no-op',
        unread: true,
      }),
    ]);
  });

  it('routes logistics document quality alerts to the logistics module', () => {
    const notifications = generateNotifications({
      id: 'OP-TEST',
      tipo: 'IMPORTACAO',
      documentos: {
        bl: { numero: 'BL-001' },
      },
    });

    const documentAlert = notifications.find(notification => notification.id.startsWith('doc-bl-'));

    expect(documentAlert).toEqual(expect.objectContaining({
      module: 'logistica',
    }));
  });
});
