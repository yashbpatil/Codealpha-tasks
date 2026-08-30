// Shared logic for rendering a list of posts with like/comment/edit/delete
// Used by feed.js and profile.js

function renderPostCard(post) {
  const me = getCurrentUser();
  const isOwner = me && post.user && post.user._id === me._id;
  const liked = me && post.likes.some((id) => id === me._id || id?._id === me._id);
  const likesCount = post.likes.length;

  const wrapper = document.createElement('div');
  wrapper.className = 'card post-card';
  wrapper.dataset.postId = post._id;

  wrapper.innerHTML = `
    <div class="post-header">
      ${avatarHtml(post.user)}
      <div class="who">
        <div class="name"><a href="/profile.html?username=${post.user.username}">${escapeHtml(post.user.name)}</a></div>
        <div class="meta">@${escapeHtml(post.user.username)} · ${timeAgo(post.createdAt)}</div>
      </div>
      ${isOwner ? `
        <div class="post-owner-actions">
          <button class="editBtn" title="Edit">✏️ Edit</button>
          <button class="deleteBtn" title="Delete">🗑️ Delete</button>
        </div>` : ''}
    </div>

    <div class="post-content" data-role="content">${escapeHtml(post.content)}</div>
    ${post.image ? `<img class="post-image" src="${post.image}" alt="post image" />` : ''}

    <div class="post-actions">
      <button class="likeBtn ${liked ? 'liked' : ''}">
        <span class="likeIcon">${liked ? '❤️' : '🤍'}</span>
        <span class="likeCount">${likesCount}</span>
      </button>
      <button class="commentToggleBtn">💬 <span class="commentCount">…</span></button>
    </div>

    <div class="comments-section hidden" data-role="comments">
      <div class="commentsList"></div>
      <form class="comment-form">
        <input type="text" placeholder="Write a comment..." maxlength="300" required />
        <button type="submit">Send</button>
      </form>
    </div>
  `;

  // Like button
  wrapper.querySelector('.likeBtn').addEventListener('click', async () => {
    try {
      const data = await apiRequest(`/posts/${post._id}/like`, { method: 'PUT' });
      const btn = wrapper.querySelector('.likeBtn');
      btn.classList.toggle('liked', data.liked);
      btn.querySelector('.likeIcon').textContent = data.liked ? '❤️' : '🤍';
      btn.querySelector('.likeCount').textContent = data.likesCount;
    } catch (err) {
      showToast(err.message);
    }
  });

  // Comment toggle + load
  const commentsSection = wrapper.querySelector('[data-role="comments"]');
  const commentCountEl = wrapper.querySelector('.commentCount');
  let commentsLoaded = false;

  loadCommentCount();

  async function loadCommentCount() {
    try {
      const data = await apiRequest(`/posts/${post._id}/comments`);
      commentCountEl.textContent = data.comments.length;
      wrapper.__comments = data.comments;
    } catch (err) {
      commentCountEl.textContent = '0';
    }
  }

  wrapper.querySelector('.commentToggleBtn').addEventListener('click', async () => {
    commentsSection.classList.toggle('hidden');
    if (!commentsSection.classList.contains('hidden') && !commentsLoaded) {
      renderComments(wrapper.__comments || []);
      commentsLoaded = true;
    }
  });

  function renderComments(comments) {
    const list = wrapper.querySelector('.commentsList');
    if (!comments.length) {
      list.innerHTML = `<p class="text-muted" style="font-size:0.8rem;">No comments yet.</p>`;
      return;
    }
    list.innerHTML = comments
      .map(
        (c) => `
        <div class="comment">
          ${avatarHtml(c.user, 'avatar-sm')}
          <div class="bubble">
            <span class="cname">${escapeHtml(c.user.name)}</span>${escapeHtml(c.content)}
          </div>
        </div>`
      )
      .join('');
  }

  // Add comment
  wrapper.querySelector('.comment-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = e.target.querySelector('input');
    const content = input.value.trim();
    if (!content) return;
    try {
      const data = await apiRequest(`/posts/${post._id}/comments`, {
        method: 'POST',
        body: { content },
      });
      input.value = '';
      wrapper.__comments = [...(wrapper.__comments || []), data.comment];
      renderComments(wrapper.__comments);
      commentCountEl.textContent = wrapper.__comments.length;
    } catch (err) {
      showToast(err.message);
    }
  });

  // Owner actions: edit / delete
  if (isOwner) {
    wrapper.querySelector('.deleteBtn').addEventListener('click', async () => {
      if (!confirm('Delete this post?')) return;
      try {
        await apiRequest(`/posts/${post._id}`, { method: 'DELETE' });
        wrapper.remove();
        showToast('Post deleted');
      } catch (err) {
        showToast(err.message);
      }
    });

    wrapper.querySelector('.editBtn').addEventListener('click', () => {
      const contentEl = wrapper.querySelector('[data-role="content"]');
      const currentText = post.content;

      contentEl.innerHTML = `
        <textarea class="editTextarea" maxlength="500">${escapeHtml(currentText)}</textarea>
        <div style="margin-top:6px; display:flex; gap:8px;">
          <button class="btn btn-sm saveEditBtn">Save</button>
          <button class="btn btn-sm btn-outline cancelEditBtn" type="button">Cancel</button>
        </div>
      `;

      wrapper.querySelector('.cancelEditBtn').addEventListener('click', () => {
        contentEl.textContent = currentText;
      });

      wrapper.querySelector('.saveEditBtn').addEventListener('click', async () => {
        const newContent = wrapper.querySelector('.editTextarea').value.trim();
        if (!newContent) return showToast('Post cannot be empty');
        try {
          const data = await apiRequest(`/posts/${post._id}`, {
            method: 'PUT',
            body: { content: newContent },
          });
          post.content = data.post.content;
          contentEl.textContent = data.post.content;
          showToast('Post updated');
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  }

  return wrapper;
}

function renderPostsList(containerEl, posts, emptyStateEl) {
  containerEl.innerHTML = '';
  if (!posts.length) {
    if (emptyStateEl) emptyStateEl.classList.remove('hidden');
    return;
  }
  if (emptyStateEl) emptyStateEl.classList.add('hidden');
  posts.forEach((post) => containerEl.appendChild(renderPostCard(post)));
}
