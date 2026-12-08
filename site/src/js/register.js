// Register page. For now it is "Get notified": name and email only.
// The registration form comes back here once the date is set and the backend is ready.
import './site.js';
import { bindForm } from './forms.js';
import '../styles/event-card.css';
import '../styles/register.css';

bindForm(document.getElementById('notify-form'), {
  path: 'notify',
  subject: 'Tell me about the first HackRow hackathon',
  success: 'Thank you. We will write to you once the date and city are set.',
});
