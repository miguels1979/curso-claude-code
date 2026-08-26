const API_BASE = '';

function showMessage(el, text, type) {
  el.textContent = text;
  el.className = 'message visible ' + type;
}

function getToken() {
  return localStorage.getItem('kohi_token');
}

function requireAuth() {
  const token = getToken();
  if (!token) {
    window.location.href = 'login.html';
    return null;
  }
  return token;
}
