import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('AppController (HTTP smoke with mocked persistence)', () => {
  let app: NestFastifyApplication | undefined;

  beforeAll(async () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      JWT_SECRET: 'http-smoke-test-only',
      PAIRING_CODE_PEPPER: 'http-smoke-pairing-only',
      DEVICE_TOKEN_PEPPER: 'http-smoke-device-only',
    });

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();

    app = moduleFixture.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
    );
    await app.init();
  });

  afterAll(async () => {
    try {
      await app?.close();
    } finally {
      jest.restoreAllMocks();
    }
  });

  it('GET / returns the application response', async () => {
    const response = await app!.inject({ method: 'GET', url: '/' });
    expect(response.statusCode).toBe(200);
    expect(response.body).toBe('Hello World!');
  });
});
