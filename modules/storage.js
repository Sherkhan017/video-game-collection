import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dataFile = fileURLToPath(new URL('../data/games.json', import.meta.url));

export async function getAll() {
  try {
    const contents = await readFile(dataFile, 'utf8');
    return JSON.parse(contents);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }

    await mkdir(dirname(dataFile), { recursive: true });
    await writeFile(dataFile, '[]\n', 'utf8');
    return [];
  }
}

export async function getById(id) {
  const games = await getAll();
  return games.find((game) => game.id === id) ?? null;
}

export async function create(newGame) {
  const games = await getAll();
  games.push(newGame);
  await writeFile(dataFile, `${JSON.stringify(games, null, 2)}\n`, 'utf8');
  return newGame;
}
