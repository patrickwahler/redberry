import { render } from 'preact';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import { App } from './App';
import { applyTheme, getInitialTheme } from './utils/theme';

applyTheme(getInitialTheme(), false);

const root = document.getElementById('app');
if (root) {
  render(<App />, root);
}
