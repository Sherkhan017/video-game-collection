import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dataFile = fileURLToPath(new URL('../data/games.json', import.meta.url));

export async function findAll() {
  try {
    const raw = await readFile(dataFile, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored games data must be a JSON array');
    }
    return parsed;
  } catch (err) {
    if (err.code === 'ENOENT') {
      await mkdir(path.dirname(dataFile), { recursive: true });
      await writeFile(dataFile, '[]\n', 'utf8');
      return [];
    }
    throw err;
  }
}

export async function findById(id) {
  const games = await findAll();
  return games.find((g) => g.id === id) ?? null;
}

export async function saveAll(games) {
  await mkdir(path.dirname(dataFile), { recursive: true });
  await writeFile(dataFile, `${JSON.stringify(games, null, 2)}\n`, 'utf8');
}
