import './preview.css';
import { DocsPage } from './Guidelines.jsx';

/** Density toolbar: html[data-density] (ADR-0001 D11). */
export const globalTypes = {
  density: {
    description: 'Density',
    toolbar: { title: 'Density', icon: 'component', items: ['compact', 'default', 'comfortable'], dynamicTitle: true },
  },
};

export const initialGlobals = { density: 'default' };

export const decorators = [
  (Story, context) => {
    document.documentElement.lang = 'en';
    document.documentElement.dataset.density = context.globals.density ?? 'default';
    return <Story />;
  },
];

// Every component gets a docs page with its guidelines (ADR-0004).
export const tags = ['autodocs'];

export const parameters = {
  layout: 'padded',
  controls: { expanded: true },
  docs: { page: DocsPage },
};
