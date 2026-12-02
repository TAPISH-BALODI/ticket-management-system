import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from '../src/app.module';
import express = require('express');

async function bootstrap() {
  const server = express();
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server), { abortOnError: false });
  app.enableCors();
  await app.init();
  return server;
}

let ready: ReturnType<typeof bootstrap>;
export default async (req: express.Request, res: express.Response) => {
  ready ??= bootstrap().catch(error => {
    ready = undefined;
    throw error;
  });
  const server = await ready;
  return server(req, res);
};
