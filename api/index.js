import os from 'node:os';
import path from 'node:path';
import { createApp } from '../backend/src/server.js';

const storePath = path.join(os.tmpdir(), 'researchverse-store.json');
const app = createApp({ storePath });

export default app;
