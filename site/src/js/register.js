// Register page: "Get notified" until the backend says registration is open, then the registration form.
import './site.js';
import { api, bindForm } from './forms.js';
import '../styles/register.css';

bindForm(document.getElementById('notify-form'), {
  path: 'notify',
  success: 'Thank you. We’ll email you when registration opens.',
});

bindForm(document.getElementById('register-form'), {
  path: 'register',
  success: 'You’re registered. Check your email for what happens next.',
});

// Ask the backend whether registration is open. If it can't be reached, stay on "Get notified".
(async () => {
  try {
    const { res, json } = await api('status');
    if (!res.ok || !json.open) return;
    document.getElementById('notify').hidden = true;
    document.getElementById('register-now').hidden = false;
    document.querySelector('.sticker').setAttribute('href', '#register-now');
    document.querySelector('.sticker').setAttribute('aria-label', 'Register for the first HackRow hackathon');
    document.dispatchEvent(new Event('hr:sections-changed'));
  } catch {
    /* backend not reachable or not configured: leave the page as it is */
  }
})();
