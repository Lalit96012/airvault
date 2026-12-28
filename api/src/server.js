import 'dotenv/config';
import { loadConfig } from './config.js';
import { createApp } from './app.js';
import { connectDb, disconnectDb, isDbReady } from './db.js';
import { userRepo } from './models/User.js';

async function main() {
  const config = loadConfig();
  await connectDb(config.MONGODB_URI);
  const app = createApp({ config, users: userRepo, isDbReady });
  const server = app.listen(config.PORT, () => console.log(`AirVault API on http://localhost:${config.PORT}`));
  const stop = () => server.close(() => disconnectDb().then(() => process.exit(0)));
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
