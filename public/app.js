const gameList = document.querySelector('#game-list');
const collectionCount = document.querySelector('#collection-count');
const listStatus = document.querySelector('#list-status');
const completedCount = document.querySelector('#completed-count');
const averageRating = document.querySelector('#average-rating');
const filterForm = document.querySelector('#filter-form');
const platformFilter = document.querySelector('#platform-filter');
const resetFilter = document.querySelector('#reset-filter');
const gameForm = document.querySelector('#game-form');
const formMessage = document.querySelector('#form-message');

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function renderGames(games) {
  gameList.replaceChildren();

  if (games.length === 0) {
    gameList.append(createTextElement('p', 'empty-state', 'No games found for this platform. Try another platform or add a game.'));
    return;
  }

  for (const game of games) {
    const card = document.createElement('article');
    card.className = 'game-card';

    const top = document.createElement('div');
    top.className = 'card-top';
    top.append(createTextElement('span', 'genre-badge', game.genre));
    top.append(createTextElement(
      'span',
      game.completed ? 'completed-badge' : 'progress-badge',
      game.completed ? 'Completed' : 'In progress'
    ));

    const title = createTextElement('h3', '', game.title);
    const meta = document.createElement('div');
    meta.className = 'game-meta';
    meta.append(createTextElement('span', '', game.platform));
    meta.append(createTextElement('span', '', String(game.releaseYear)));
    const rating = createTextElement('span', 'rating', String(game.rating.toFixed(1)));
    const tags = document.createElement('div');
    tags.className = 'tag-list';
    for (const tag of game.tags) {
      tags.append(createTextElement('span', 'tag', tag));
    }

    card.append(top, title, meta, rating, tags, createTextElement('span', 'game-id', game.id));
    gameList.append(card);
  }
}

function updatePlatformOptions(games) {
  const selectedPlatform = platformFilter.value;
  const platforms = [...new Set(games.map((game) => game.platform))]
    .sort((first, second) => first.localeCompare(second));
  platformFilter.replaceChildren(new Option('All platforms', ''));

  for (const platform of platforms) {
    platformFilter.add(new Option(platform, platform));
  }

  platformFilter.value = selectedPlatform;
}

async function loadGames(platform = '') {
  listStatus.textContent = 'Loading your collection…';
  const searchParams = new URLSearchParams();
  if (platform.trim()) {
    searchParams.set('platform', platform.trim());
  }
  const query = platform.trim() ? `?${searchParams.toString()}` : '';
  const response = await fetch(`/api/games${query}`, { cache: 'no-store' });
  const games = await response.json();

  if (!response.ok) {
    throw new Error(games.error || 'Unable to load games.');
  }

  if (!platform.trim()) {
    updatePlatformOptions(games);
    collectionCount.textContent = String(games.length);
    completedCount.textContent = String(games.filter((game) => game.completed).length);
    const average = games.length
      ? games.reduce((total, game) => total + game.rating, 0) / games.length
      : 0;
    averageRating.textContent = games.length ? `${average.toFixed(1)} / 10` : '—';
  }
  renderGames(games);
  listStatus.textContent = `${games.length} ${games.length === 1 ? 'game' : 'games'} shown`;
}

function showFormMessage(message, isSuccess = false) {
  formMessage.textContent = message;
  formMessage.hidden = false;
  formMessage.classList.toggle('success', isSuccess);
}

filterForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    await loadGames(platformFilter.value);
  } catch (error) {
    listStatus.textContent = error.message;
  }
});

resetFilter.addEventListener('click', async () => {
  platformFilter.value = '';
  try {
    await loadGames();
  } catch (error) {
    listStatus.textContent = error.message;
  }
});

gameForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formMessage.hidden = true;

  const formData = new FormData(gameForm);
  const game = {
    title: formData.get('title'),
    genre: formData.get('genre'),
    platform: formData.get('platform'),
    releaseYear: Number(formData.get('releaseYear')),
    rating: Number(formData.get('rating')),
    completed: formData.has('completed'),
    tags: String(formData.get('tags') || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
  };

  try {
    const response = await fetch('/api/games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(game)
    });
    const result = await response.json();

    if (!response.ok) {
      showFormMessage(result.error || 'Unable to add this game.');
      return;
    }

    gameForm.reset();
    showFormMessage(`${result.title} was added to your collection.`, true);
    platformFilter.value = '';
    await loadGames();
  } catch (error) {
    showFormMessage(error.message || 'Unable to connect to the server.');
  }
});

loadGames().catch((error) => {
  listStatus.textContent = error.message || 'Unable to load your collection.';
  gameList.replaceChildren(createTextElement('p', 'empty-state', 'Could not load games. Please try again.'));
});
