import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { openApiDocument } from './docs/openapi.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { v1Router } from './routes/v1.js';

export const app = express();

app.set('trust proxy', env.APP_ENV === 'staging' || env.isProduction ? 1 : false);
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', env: env.APP_ENV, version: env.APP_VERSION });
});

// Swagger UI: aktif di development/test/staging, mati di production
if (!env.isProduction) {
  app.get('/api/docs.json', (_req, res) => {
    res.json(openApiDocument);
  });
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument, {
    customSiteTitle: 'Todo App API',
    swaggerOptions: { persistAuthorization: true },
  }));
}

app.use('/api/v1', v1Router);

app.use(notFoundHandler);
app.use(errorHandler);
