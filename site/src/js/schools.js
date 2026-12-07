// Schools page: school registration (a teacher or school contact, never student details).
import './site.js';
import { bindForm } from './forms.js';
import '../styles/schools.css';

bindForm(document.getElementById('school-form'), {
  path: 'school',
  success: 'Thank you. We’ve got your school’s details and will be in touch.',
});
