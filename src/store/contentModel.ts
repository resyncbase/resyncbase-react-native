import { create } from 'zustand';
import type {
  ContentView,
  FunctionRegistry,
  NavigationRegistry,
  LogAnalytics,
} from '../types';

// Per-instance content state
export interface ContentViewItem {
  content: ContentView | null;
  loading: boolean;
  error: any;
  functionRegistry?: FunctionRegistry;
  navigationRegistry?: NavigationRegistry;
  logAnalytics?: LogAnalytics;
}

export interface ContentViewState {
  contentViews: Record<string, ContentViewItem>;
  loadContentView: (
    contentViewName: string,
    customProps?: {
      functionRegistry?: FunctionRegistry;
      navigationRegistry?: NavigationRegistry;
      logAnalytics?: LogAnalytics;
    }
  ) => Promise<void>;
}

const initialContentViewState: ContentViewState = {
  contentViews: {},
  loadContentView: async () => Promise.resolve(),
};

export const contentModel = create<ContentViewState>((set, get) => ({
  ...initialContentViewState,
  loadContentView: async (contentViewName, customProps) => {
    // check if content view is already loaded
    if (get().contentViews[contentViewName]) {
      return;
    }

    try {
      // Import ResyncBase dynamically to avoid circular dependencies
      const { ResyncBase } = await import('resyncbase');

      const allContent = ResyncBase.getContent();
      const foundContent = allContent.find(
        (item: any) => item.name === contentViewName
      );

      if (foundContent) {
        set({
          contentViews: {
            ...get().contentViews,
            [contentViewName]: {
              content: foundContent as ContentView,
              loading: false,
              error: null,
              functionRegistry: customProps?.functionRegistry,
              navigationRegistry: customProps?.navigationRegistry,
              logAnalytics: customProps?.logAnalytics,
            },
          },
        });
      } else {
        throw new Error(`Content view "${contentViewName}" not found`);
      }
    } catch (error) {
      console.error(error);
    }
  },
}));
