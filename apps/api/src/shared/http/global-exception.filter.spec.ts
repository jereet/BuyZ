import { ArgumentsHost, HttpStatus } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from './app-error';
import { GlobalExceptionFilter } from './global-exception.filter';

function createMockHost() {
  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({ status }),
    }),
  } as unknown as ArgumentsHost;

  return { host, status, json };
}

describe('GlobalExceptionFilter', () => {
  it('formatea AppError siguiendo el contrato estándar de API', () => {
    const filter = new GlobalExceptionFilter();
    const { host, status, json } = createMockHost();

    filter.catch(
      new AppError(
        HttpStatus.FORBIDDEN,
        'GROUP_MEMBERSHIP_REQUIRED',
        'No pertenecés como miembro activo a este grupo.',
        { groupId: 'g1' },
      ),
      host,
    );

    expect(status).toHaveBeenCalledWith(HttpStatus.FORBIDDEN);
    expect(json).toHaveBeenCalledWith({
      error: {
        code: 'GROUP_MEMBERSHIP_REQUIRED',
        message: 'No pertenecés como miembro activo a este grupo.',
        details: { groupId: 'g1' },
      },
    });
  });

  it('encapsula errores inesperados como INTERNAL_SERVER_ERROR sin filtrar stack', () => {
    const filter = new GlobalExceptionFilter();
    const { host, status, json } = createMockHost();

    filter.catch(new Error('fallo interno'), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(json).toHaveBeenCalledWith({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Ocurrió un error interno inesperado.',
        details: {},
      },
    });
  });
});
