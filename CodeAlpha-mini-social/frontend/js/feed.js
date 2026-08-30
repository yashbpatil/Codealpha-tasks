requireAuth();
renderNavbar('feed');

const postsList = document.getElementById('postsList');
const loadingSpinner = document.getElementById('loadingSpinner');
const emptyState = document.getElementById('emptyState');
const tabFeed = document.getElementById('tabFeed');
const tabExplore = document.getElementById('tabExplore');

let currentTab = 'feed';

async function loadPosts() {
  loadingSpinner.classList.remove('hidden');
  postsList.innerHTML = '';
  emptyState.classList.add('hidden');
  try {
    const endpoint = currentTab === 'feed' ? '/posts/feed' : '/posts';
    const data = await apiRequest(endpoint);
    renderPostsList(postsList, data.posts, emptyState);
  } catch (err) {
    showToast(err.message);
  } finally {
    loadingSpinner.classList.add('hidden');
  }
}

tabFeed.addEventListener('click', () => {
  currentTab = 'feed';
  tabFeed.className = 'btn-sm btn';
  tabExplore.className = 'btn-sm btn-outline';
  loadPosts();
});

tabExplore.addEventListener('click', () => {
  currentTab = 'explore';
  tabExplore.className = 'btn-sm btn';
  tabFeed.className = 'btn-sm btn-outline';
  loadPosts();
});

// Image preview for new post
const postImageInput = document.getElementById('postImage');
const imagePreviewWrap = document.getElementById('imagePreviewWrap');
const imagePreview = document.getElementById('imagePreview');

postImageInput.addEventListener('change', () => {
  const file = postImageInput.files[0];
  if (!file) {
    imagePreviewWrap.classList.add('hidden');
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    imagePreview.src = e.target.result;
    imagePreviewWrap.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
});

// Create post
const postForm = document.getElementById('postForm');
const postError = document.getElementById('postError');
const postSubmitBtn = document.getElementById('postSubmitBtn');

postForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  postError.textContent = '';
  const content = document.getElementById('postContent').value.trim();
  if (!content) return;

  postSubmitBtn.disabled = true;
  postSubmitBtn.textContent = 'Posting...';

  try {
    const formData = new FormData();
    formData.append('content', content);
    const file = postImageInput.files[0];
    if (file) formData.append('image', file);

    await apiRequest('/posts', { method: 'POST', body: formData, isForm: true });

    postForm.reset();
    imagePreviewWrap.classList.add('hidden');
    showToast('Post created!');
    loadPosts();
  } catch (err) {
    postError.textContent = err.message;
  } finally {
    postSubmitBtn.disabled = false;
    postSubmitBtn.textContent = 'Post';
  }
});

loadPosts();
