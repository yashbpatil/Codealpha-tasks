requireAuth();
renderNavbar('search');

const searchInput = document.getElementById('searchInput');
const resultsList = document.getElementById('resultsList');
const emptyState = document.getElementById('emptyState');
let debounceTimer;

searchInput.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  const q = searchInput.value.trim();
  if (!q) {
    resultsList.innerHTML = '';
    emptyState.classList.add('hidden');
    return;
  }
  debounceTimer = setTimeout(() => runSearch(q), 300);
});

async function runSearch(q) {
  try {
    const data = await apiRequest(`/users/search?q=${encodeURIComponent(q)}`);
    renderResults(data.users);
  } catch (err) {
    showToast(err.message);
  }
}

function renderResults(users) {
  if (!users.length) {
    resultsList.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');
  resultsList.innerHTML = users
    .map(
      (u) => `
      <a href="/profile.html?username=${u.username}" style="text-decoration:none; color:inherit;">
        <div class="user-row">
          ${avatarHtml(u)}
          <div class="info">
            <div class="uname">@${escapeHtml(u.username)}</div>
            <div class="fname">${escapeHtml(u.name)}</div>
          </div>
        </div>
      </a>`
    )
    .join('');
}
