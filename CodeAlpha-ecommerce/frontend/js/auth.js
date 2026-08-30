document.addEventListener('DOMContentLoaded', () => {
  if (isLoggedIn() && (window.location.pathname === '/login' || window.location.pathname === '/register')) {
    window.location.href = '/';
    return;
  }

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const alertBox = document.getElementById('alert');

  function showAlert(msg, type = 'error') {
    if (alertBox) {
      alertBox.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
    }
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      try {
        const data = await api('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        setAuth(data.token, data.user);
        showAlert('Login successful! Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = data.user.role === 'admin' ? '/admin' : '/';
        }, 800);
      } catch (err) {
        showAlert(err.message);
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      try {
        const data = await api('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password })
        });
        setAuth(data.token, data.user);
        showAlert('Registration successful! Redirecting...', 'success');
        setTimeout(() => { window.location.href = '/'; }, 800);
      } catch (err) {
        showAlert(err.message);
      }
    });
  }
});
