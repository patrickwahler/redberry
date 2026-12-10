import { render } from 'preact';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import { App } from './App';
import { applyDocumentLanguage, getInitialLanguage, I18nProvider } from './i18n';
import { applyTheme, getInitialTheme } from './utils/theme';

applyTheme(getInitialTheme(), false);
applyDocumentLanguage(getInitialLanguage());

const root = document.getElementById('app');
if (root) {
  render(
    <I18nProvider>
      <App />
    </I18nProvider>,
    root
  );
}
