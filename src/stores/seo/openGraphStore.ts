import { createStore } from 'zustand/vanilla';

export interface OpenGraphInputs {
  title: string;
  description: string;
  image: string;
  url: string;
}

export interface OpenGraphState {
  inputs: OpenGraphInputs;
  setInput: (key: keyof OpenGraphInputs, value: string) => void;
  resetToDefaults: () => void;
}

export const openGraphStore = createStore<OpenGraphState>()((set) => ({
  inputs: {
    title: 'The Ultimate Guide to Open Graph Meta Tags',
    description: 'Learn how to perfectly optimize your website links for social media sharing using OG tags. Preview Facebook, Twitter, and LinkedIn cards instantly.',
    image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    url: 'https://swiftkithub.com/seo-guide',
  },

  setInput: (key, value) => {
    set((state) => ({
      inputs: {
        ...state.inputs,
        [key]: value,
      },
    }));
  },

  resetToDefaults: () => {
    set({
      inputs: {
        title: 'The Ultimate Guide to Open Graph Meta Tags',
        description: 'Learn how to perfectly optimize your website links for social media sharing using OG tags. Preview Facebook, Twitter, and LinkedIn cards instantly.',
        image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        url: 'https://swiftkithub.com/seo-guide',
      }
    });
  },
}));
