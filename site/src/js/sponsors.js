// Sponsors page: the contact form. The "what you get" circle, the tier tabs and the
// comparison table were taken out until the Partnerships team has real data for them.
import './site.js';
import { bindForm } from './forms.js';
import '../styles/sponsors.css';

bindForm(document.getElementById('sponsor-form'), {
  path: 'sponsor',
  subject: 'Sponsoring HackRow',
  success: 'Thank you. We will write back soon.',
});
