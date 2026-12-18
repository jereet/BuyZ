import { describe, expect, it } from 'vitest';
import { ExpoPushProvider } from './expo-push.provider';

describe('ExpoPushProvider', () => {
  it('devuelve lista vacía sin hacer llamadas de red cuando no hay mensajes', async () => {
    const provider = new ExpoPushProvider();
    await expect(provider.sendBatch([])).resolves.toEqual([]);
  });
});
