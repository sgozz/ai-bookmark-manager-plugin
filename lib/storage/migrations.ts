import { storage } from '@wxt-dev/storage';
import { CURRENT_SCHEMA_VERSION } from '../types';

const versionItem = storage.defineItem<number>(
  'local:schemaVersion',
  { fallback: 0 },
);

type Migration = {
  version: number;
  migrate: () => Promise<void>;
};

const migrations: Migration[] = [
  {
    version: 1,
    async migrate() {
      // Initial schema - no migration needed
    },
  },
];

export async function runMigrations(): Promise<void> {
  const currentVersion = await versionItem.getValue();

  if (currentVersion >= CURRENT_SCHEMA_VERSION) return;

  for (const migration of migrations) {
    if (migration.version > currentVersion) {
      console.log(`[Migrations] Running migration v${migration.version}`);
      await migration.migrate();
    }
  }

  await versionItem.setValue(CURRENT_SCHEMA_VERSION);
  console.log(`[Migrations] Schema updated to v${CURRENT_SCHEMA_VERSION}`);
}
