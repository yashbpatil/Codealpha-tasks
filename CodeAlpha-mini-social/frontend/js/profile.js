requireAuth();
renderNavbar('profile');

const params = new URLSearchParams(window.location.search);
const username = params.get('username') || (getCurrentUser() ? getCurrentUser().username : '');

const profileCard = document.getElementById('profileCard');
const postsList = document.getElementById('postsList');
const emptyState = document.getElementById('emptyState');
const editProfileCard = document.getElementById('editProfileCard');

async function loadProfile() {
  profileCard.innerHTML = '<div class="spinner"></div>';
  try {
    const data = await apiRequest(`/users/${username}`);
    renderProfile(data.user);
    renderPostsList(postsList, data.posts, emptyState);
  } catch (err) {
    profileCard.innerHTML = `<p class="error-text">${err.message}</p>`;
  }
}

function renderProfile(user) {
  const me = getCurrentUser();
  const isMe = me && me.username === user.username;
  const iAmFollowing = me && user.followers.some((f) => (f._id || f) === me._id);

  profileCard.innerHTML = `
    <div class="profile-header">
      ${avatarHtml(user, 'avatar-lg')}
      <div>
        <div style="font-weight:800; font-size:1.2rem;">${escapeHtml(user.name)}</div>
        <div class="text-muted">@${escapeHtml(user.username)}</div>
      </div>
    </div>
    <p class="profile-bio">${escapeHtml(user.bio || 'No bio yet.')}</p>
    <div class="profile-stats">
      <div><strong>${user.followersCount ?? user.followers.length}</strong><span>Followers</span></div>
      <div><strong>${user.followingCount ?? user.following.length}</strong><span>Following</span></div>
    </div>
    <div id="profileActionBtn"></div>
  `;

  const actionWrap = document.getElementById('profileActionBtn');
  if (isMe) {
    actionWrap.innerHTML = `<button class="btn btn-outline btn-sm" id="editProfileBtn">Edit Profile</button>`;
    document.getElementById('editProfileBtn').addEventListener('click', () => {
      document.getElementById('editName').value = user.name;
      document.getElementById('editBio').value = user.bio || '';
      editProfileCard.classList.remove('hidden');
      editProfileCard.scrollIntoView({ behavior: 'smooth' });
    });
  } else {
    actionWrap.innerHTML = `
      <button class="btn btn-sm ${iAmFollowing ? 'btn-outline' : ''}" id="followBtn">
        ${iAmFollowing ? 'Unfollow' : 'Follow'}
      </button>`;
    document.getElementById('followBtn').addEventListener('click', async () => {
      try {
        const endpoint = iAmFollowing ? `/users/unfollow/${user._id}` : `/users/follow/${user._id}`;
        await apiRequest(endpoint, { method: 'PUT' });
        showToast(iAmFollowing ? 'Unfollowed' : 'Now following');
        loadProfile();
      } catch (err) {
        showToast(err.message);
      }
    });
  }
}

document.getElementById('cancelEditProfile').addEventListener('click', () => {
  editProfileCard.classList.add('hidden');
});

document.getElementById('editProfileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('editProfileError');
  errorEl.textContent = '';

  try {
    const formData = new FormData();
    formData.append('name', document.getElementById('editName').value.trim());
    formData.append('bio', document.getElementById('editBio').value.trim());
    const file = document.getElementById('editProfileImage').files[0];
    if (file) formData.append('profileImage', file);

    const data = await apiRequest('/users/profile', { method: 'PUT', body: formData, isForm: true });
    setCurrentUser(data.user);
    showToast('Profile updated!');
    editProfileCard.classList.add('hidden');
    loadProfile();
  } catch (err) {
    errorEl.textContent = err.message;
  }
});

loadProfile();
