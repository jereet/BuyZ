import { describe, expect, it } from 'vitest';
import { ScryptPasswordHasher } from './password-hasher';

describe('ScryptPasswordHasher', () => {
  const hasher = new ScryptPasswordHasher();

  it('genera hashes distintos por salt y verifica correctamente la contraseña', async () => {
    const hash1 = await hasher.hash('ClaveSegura123');
    const hash2 = await hasher.hash('ClaveSegura123');

    expect(hash1).not.toBe(hash2);
    await expect(hasher.verify('ClaveSegura123', hash1)).resolves.toBe(true);
    await expect(hasher.verify('OtraClave', hash1)).resolves.toBe(false);
  });

  it('rechaza formatos de hash inválidos sin lanzar excepciones', async () => {
    await expect(hasher.verify('ClaveSegura123', 'formato-roto')).resolves.toBe(
      false,
    );
  });
});
