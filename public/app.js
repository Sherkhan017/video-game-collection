const state = {
  page: 1,
  limit: 10,
  search: '',
  platform: '',
  sort: 'title',
  order: 'asc',
  totalPages: 1
};

const els = {
  gamesGrid: document.getElementById('gamesGrid'),
  statusBanner: document.getElementById('statusBanner'),
  pageInfo: document.getElementById('pageInfo'),
  prevPageBtn: document.getElementById('prevPageBtn'),
  nextPageBtn: document.getElementById('nextPageBtn'),
  queryForm: document.getElementById('queryForm'),
  searchInput: document.getElementById('searchInput'),
  platformInput: document.getElementById('platformInput'),
  sortSelect: document.getElementById('sortSelect'),
  orderSelect: document.getElementById('orderSelect'),
  limitSelect: document.getElementById('limitSelect'),
  resetQueryBtn: document.getElementById('resetQueryBtn'),
  gameForm: document.getElementById('gameForm'),
  formTitle: document.getElementById('formTitle'),
  submitGameBtn: document.getElementById('submitGameBtn'),
  cancelEditBtn: document.getElementById('cancelEditBtn'),
  formMessage: document.getElementById('formMessage'),
  editId: document.getElementById('editId'),
  titleInput: document.getElementById('titleInput'),
  genreInput: document.getElementById('genreInput'),
  platformFieldInput: document.getElementById('platformFieldInput'),
  yearInput: document.getElementById('yearInput'),
  ratingInput: document.getElementById('ratingInput'),
  tagsInput: document.getElementById('tagsInput'),
  completedInput: document.getElementById('completedInput'),
  detailBox: document.getElementById('detailBox'),
  detailContent: document.getElementById('detailContent'),
  closeDetailsBtn: document.getElementById('closeDetailsBtn'),
  statShown: document.getElementById('statShown'),
  statTotal: document.getElementById('statTotal'),
  statCompleted: document.getElementById('statCompleted'),
  statRating: document.getElementById('statRating')
};

function setStatus(text, type = 'info') {
  els.statusBanner.textContent = text;
  els.statusBanner.dataset.type = type;
}

function setFormMessage(text, isError = false) {
  els.formMessage.textContent = text;
  els.formMessage.className = isError ? 'message error' : 'message success';
}

function updateStats(items, totalItems, statistics = {}) {
  els.statShown.textContent = String(items.length);
  els.statTotal.textContent = String(totalItems);
  els.statCompleted.textContent = String(statistics.completed ?? 0);
  els.statRating.textContent = Number(statistics.averageRating ?? 0).toFixed(1);
}

function resetForm() {
  els.editId.value = '';
  els.gameForm.reset();
  els.yearInput.value = '2024';
  els.ratingInput.value = '8.5';
  els.formTitle.textContent = 'Add a Game';
  els.submitGameBtn.textContent = 'Create';
  els.cancelEditBtn.classList.add('hidden');
}

function startEdit(game) {
  els.editId.value = game.id;
  els.titleInput.value = game.title;
  els.genreInput.value = game.genre;
  els.platformFieldInput.value = game.platform;
  els.yearInput.value = String(game.releaseYear);
  els.ratingInput.value = String(game.rating);
  els.tagsInput.value = Array.isArray(game.tags) ? game.tags.join(', ') : '';
  els.completedInput.checked = Boolean(game.completed);
  els.formTitle.textContent = 'Edit Game (PATCH)';
  els.submitGameBtn.textContent = 'Save Changes';
  els.cancelEditBtn.classList.remove('hidden');
  setFormMessage('');
}

function buildCard(game) {
  const card = document.createElement('article');
  card.className = 'game-card';

  const title = document.createElement('h3');
  title.textContent = game.title;

  const meta = document.createElement('p');
  meta.className = 'meta';
  meta.textContent = `${game.platform} • ${game.genre} • ${game.releaseYear} • ★ ${game.rating}`;

  const status = document.createElement('span');
  status.className = `badge ${game.completed ? 'done' : 'backlog'}`;
  status.textContent = game.completed ? 'Completed' : 'In Progress';

  const tags = document.createElement('p');
  tags.className = 'tags';
  tags.textContent = Array.isArray(game.tags) && game.tags.length ? game.tags.join(', ') : 'No tags';

  const actions = document.createElement('div');
  actions.className = 'btn-row';

  const detailBtn = document.createElement('button');
  detailBtn.type = 'button';
  detailBtn.className = 'secondary';
  detailBtn.textContent = 'Details';
  detailBtn.addEventListener('click', () => loadDetails(game.id));

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.textContent = 'Edit';
  editBtn.addEventListener('click', () => startEdit(game));

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'danger';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => deleteGame(game.id, game.title));

  actions.append(detailBtn, editBtn, deleteBtn);
  card.append(title, meta, status, tags, actions);
  return card;
}

async function loadGames() {
  setStatus('Loading...', 'loading');
  const params = new URLSearchParams({
    page: String(state.page),
    limit: String(state.limit),
    sort: state.sort,
    order: state.order
  });
  if (state.search) params.set('search', state.search);
  if (state.platform) params.set('platform', state.platform);

  try {
    const res = await fetch(`/api/games?${params.toString()}`);
    const payload = await res.json();
    if (!res.ok) {
      throw new Error(payload.message || 'Failed to load games');
    }

    const items = payload.data || [];
    const pag = payload.pagination || { page: 1, totalPages: 1, totalItems: 0 };
    state.totalPages = Math.max(1, pag.totalPages || 1);

    els.gamesGrid.replaceChildren();
    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = 'No games match the current query.';
      els.gamesGrid.appendChild(empty);
    } else {
      items.forEach((game) => els.gamesGrid.appendChild(buildCard(game)));
    }

    updateStats(items, pag.totalItems ?? items.length, payload.statistics);
    els.pageInfo.textContent = `Page ${pag.page} of ${state.totalPages} (${pag.totalItems} total)`;
    els.prevPageBtn.disabled = state.page <= 1;
    els.nextPageBtn.disabled = state.page >= state.totalPages;
    setStatus('Ready', 'ok');
  } catch (err) {
    setStatus(err.message, 'error');
  }
}

async function loadDetails(id) {
  try {
    const res = await fetch(`/api/games/${encodeURIComponent(id)}`);
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.message || 'Failed to fetch details');
    const fields = [
      ['Game Title', payload.title],
      ['Genre', payload.genre],
      ['Platform', payload.platform],
      ['Release Year', payload.releaseYear],
      ['Rating', `${payload.rating} / 10`],
      ['Completion Status', payload.completed ? 'Completed' : 'In Progress'],
      ['Game ID', payload.id]
    ];
    const content = document.createElement('dl');
    content.className = 'detail-fields';
    for (const [label, value] of fields) {
      const row = document.createElement('div');
      row.className = 'detail-field';
      const term = document.createElement('dt');
      term.textContent = label;
      const description = document.createElement('dd');
      description.textContent = value == null || value === '' ? 'Not specified' : String(value);
      row.append(term, description);
      content.appendChild(row);
    }

    const tagsRow = document.createElement('div');
    tagsRow.className = 'detail-field detail-tags';
    const tagsLabel = document.createElement('dt');
    tagsLabel.textContent = 'Tags';
    const tagsValue = document.createElement('dd');
    const tags = Array.isArray(payload.tags) ? payload.tags.filter((tag) => typeof tag === 'string' && tag.trim()) : [];
    if (tags.length) {
      for (const tag of tags) {
        const badge = document.createElement('span');
        badge.className = 'badge tag-badge';
        badge.textContent = tag;
        tagsValue.appendChild(badge);
      }
    } else {
      tagsValue.textContent = 'No tags';
    }
    tagsRow.append(tagsLabel, tagsValue);
    content.appendChild(tagsRow);

    els.detailContent.replaceChildren(content);
    els.detailBox.classList.remove('hidden');
  } catch (err) {
    setFormMessage(err.message, true);
  }
}

els.closeDetailsBtn.addEventListener('click', () => {
  els.detailBox.classList.add('hidden');
  els.detailContent.replaceChildren();
});

async function deleteGame(id, title) {
  if (!window.confirm(`Delete "${title}"?`)) return;
  try {
    const res = await fetch(`/api/games/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.status !== 204) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.message || 'Delete failed');
    }
    setFormMessage(`Deleted "${title}".`);
    await loadGames();
  } catch (err) {
    setFormMessage(err.message, true);
  }
}

els.queryForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  state.search = els.searchInput.value.trim();
  state.platform = els.platformInput.value.trim();
  state.sort = els.sortSelect.value;
  state.order = els.orderSelect.value;
  state.limit = Number(els.limitSelect.value);
  state.page = 1;
  await loadGames();
});

els.resetQueryBtn.addEventListener('click', async () => {
  els.queryForm.reset();
  els.limitSelect.value = '10';
  state.search = '';
  state.platform = '';
  state.sort = 'title';
  state.order = 'asc';
  state.limit = 10;
  state.page = 1;
  await loadGames();
});

els.prevPageBtn.addEventListener('click', async () => {
  if (state.page > 1) {
    state.page -= 1;
    await loadGames();
  }
});

els.nextPageBtn.addEventListener('click', async () => {
  if (state.page < state.totalPages) {
    state.page += 1;
    await loadGames();
  }
});

els.cancelEditBtn.addEventListener('click', () => {
  resetForm();
  setFormMessage('');
});

els.gameForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const tags = els.tagsInput.value
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const payload = {
    title: els.titleInput.value.trim(),
    genre: els.genreInput.value.trim(),
    platform: els.platformFieldInput.value.trim(),
    releaseYear: Number(els.yearInput.value),
    rating: Number(els.ratingInput.value),
    completed: els.completedInput.checked,
    tags
  };

  const id = els.editId.value;
  const isEdit = Boolean(id);
  const url = isEdit ? `/api/games/${encodeURIComponent(id)}` : '/api/games';
  const method = isEdit ? 'PATCH' : 'POST';

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const body = await res.json();
    if (!res.ok) {
      const detailsText = Array.isArray(body.details)
        ? body.details.map((d) => `${d.field}: ${d.message}`).join('; ')
        : '';
      throw new Error(detailsText || body.message || 'Request failed');
    }

    resetForm();
    setFormMessage(isEdit ? 'Game updated.' : 'Game created.');
    await loadGames();
  } catch (err) {
    setFormMessage(err.message, true);
  }
});

loadGames();
