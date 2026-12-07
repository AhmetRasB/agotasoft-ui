import './preview.css';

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

export const parameters = {
  layout: 'padded',
  controls: { expanded: true },
};
