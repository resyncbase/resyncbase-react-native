import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  ScrollView,
} from 'react-native';
import type {
  ContentSection,
  ContentView,
  ContentList,
  ContentForm,
  NavigationRegistry,
  FunctionRegistry,
} from './types';
import { ResyncBase } from 'resyncbase';
import { renderList } from './ContentView/list';
import { renderSection } from './ContentView/section';
import { ContentFormRenderer } from './FormElements';

/**
 * ResyncBase Content View Component
 * Renders dynamic content views in React Native apps
 */

interface ResyncBaseContentViewProps {
  contentViewName: string;
  onElementPress?: (element: any, type: string, action?: any) => void;
  onError?: (error: any) => void;
  onLoad?: (data: any) => void;
  style?: StyleProp<ViewStyle>;
  loadingComponent?: React.ReactNode;
  errorComponent?: React.ReactNode;
  emptyComponent?: React.ReactNode;
  // Enhanced props for dynamic function handling
  functionRegistry?: FunctionRegistry;
  navigationRegistry?: NavigationRegistry;
  // Form handling
  onFormSubmit?: (formData: Record<string, any>, form: ContentForm) => void;
}

export const ResyncBaseContentView = ({
  contentViewName,
  onElementPress: _onElementPress,
  onError: _onError,
  onLoad: _onLoad,
  style,
  loadingComponent,
  errorComponent,
  emptyComponent,
  functionRegistry,
  navigationRegistry,
  onFormSubmit,
}: ResyncBaseContentViewProps) => {
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState<ContentView | null>(null);

  useEffect(() => {
    if (contentViewName) {
      // Fetch content based on contentViewName
      const content_ = ResyncBase.getContent();
      setLoading(false);
      if (content_) {
        const theContent = content_.find(
          (item: any) => item.name === contentViewName
        );
        setContent(theContent || null);
      }
    }
  }, [contentViewName]);

  // Sort sections, lists, and forms by order
  const sortedSections = useMemo(
    () => (content?.sections || []).sort((a, b) => a.order - b.order),
    [content?.sections]
  );
  const lists = useMemo(
    () => (content?.lists || []).map((list) => ({ ...list, isList: true })),
    [content?.lists]
  );
  const forms = useMemo(
    () => (content?.forms || []).map((form) => ({ ...form, isForm: true })),
    [content?.forms]
  );
  const allSections = useMemo(
    () =>
      [...sortedSections, ...lists, ...forms]
        .filter((i) => i)
        .sort((a, b) => a?.order - b?.order),
    [sortedSections, lists, forms]
  );

  // Render loading state
  if (loading) {
    if (loadingComponent) {
      return loadingComponent;
    }
    return (
      <View style={[style]}>
        <ActivityIndicator size="small" />
        <Text style={styles.loadingText}>Loading content...</Text>
      </View>
    );
  }

  // Render error state
  if (!loading && !content) {
    if (errorComponent) {
      return errorComponent;
    }
    return (
      <View style={[style]}>
        <Text style={styles.errorText}>Error: Failed</Text>
        <TouchableOpacity style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Render empty state
  if (
    !content ||
    (!content.sections && !content.lists && !content.forms) ||
    (content.sections?.length === 0 &&
      content.lists?.length === 0 &&
      content.forms?.length === 0)
  ) {
    if (emptyComponent) {
      return emptyComponent;
    }
    return (
      <View style={[style]}>
        <Text style={styles.emptyText}>No content to display</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[style]} nestedScrollEnabled>
      {allSections.map((s) => {
        // @ts-ignore
        if (s?.isList) {
          return (
            <View key={s.id}>
              {renderList(
                s as ContentList,
                functionRegistry,
                navigationRegistry
              )}
            </View>
          );
        }
        // @ts-ignore
        if (s?.isForm) {
          return (
            <View key={s.id}>
              <ContentFormRenderer
                form={s as ContentForm}
                onSubmit={async (formData) => {
                  if (onFormSubmit) {
                    onFormSubmit(formData, s as ContentForm);
                  } else {
                    console.log('Form submitted:', formData);
                    // Handle form submission here
                  }
                }}
                functionRegistry={functionRegistry}
                navigationRegistry={navigationRegistry}
              />
            </View>
          );
        }
        return (
          <View key={s.id}>
            {renderSection(
              s as ContentSection,
              functionRegistry,
              navigationRegistry
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#666666',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyText: {
    color: '#666666',
  },
  text: {
    fontSize: 16,
  },
  buttonText: {
    fontSize: 16,
  },
  iconText: {
    fontSize: 24,
  },
  // List styles
  templatePreview: {
    // padding: 16,
    // marginBottom: 16,
    // backgroundColor: '#f5f5f5',
    // borderRadius: 8,
    // borderWidth: 1,
    // borderColor: '#e0e0e0',
  },
  templateTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#666',
  },
  listContainer: {
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
    paddingHorizontal: 16,
  },
  listContentContainer: {
    // paddingHorizontal: 16,
  },
  listItem: {
    // padding: 12,
    // backgroundColor: '#ffffff',
    // borderRadius: 8,
    // borderWidth: 1,
    // borderColor: '#e0e0e0',
  },
  listItemSeparator: {
    height: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    width: '100%',
  },
  itemLabel: {
    fontSize: 12,
    color: '#666',
  },
  dataBoundBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  dataBoundText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: 'bold',
  },
});

export default ResyncBaseContentView;
