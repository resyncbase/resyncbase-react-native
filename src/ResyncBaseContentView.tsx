import { useEffect, useMemo, useState, Fragment } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type {
  ContentItem,
  ContentView,
  NavigationRegistry,
  FunctionRegistry,
  LogAnalytics,
} from './types';
import { ResyncBase } from 'resyncbase';
import { RenderList } from './ContentView/list';
import { RenderSection } from './ContentView/section';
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
  logAnalytics?: LogAnalytics;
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
  logAnalytics,
}: ResyncBaseContentViewProps) => {
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState<ContentView | null>(null);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);

  useEffect(() => {
    if (contentViewName) {
      // Fetch content based on contentViewName
      const content_ = ResyncBase.getContent();
      // console.log('content_', content_);
      setLoading(false);
      if (content_) {
        const theContent = content_.find(
          (item: any) => item.name === contentViewName
        );
        if (theContent) {
          setContent(theContent as ContentView);
          if (theContent?.contents) {
            setContentItems(theContent.contents as ContentItem[]);
          }
        }
      }
    }
  }, [contentViewName]);

  // Get root level content items (those without parentItemId) and sort by order
  const rootContentItems = useMemo(
    () =>
      contentItems
        .filter((item) => item.isVisible && !item.parentItemId)
        .sort((a, b) => a.order - b.order),
    [contentItems]
  );

  // Helper function to get children of a content item
  const getChildren = (parentItemId: string) => {
    return contentItems
      .filter((item) => item.isVisible && item.parentItemId === parentItemId)
      .sort((a, b) => a.order - b.order);
  };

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
  if (!content || rootContentItems.length === 0) {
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
    <Fragment>
      {rootContentItems.map((item) => {
        if (item.type === 'list') {
          return (
            <Fragment key={item.itemId}>
              <RenderList
                list={item}
                getChildren={getChildren}
                functionRegistry={functionRegistry}
                navigationRegistry={navigationRegistry}
                contentView={content}
              />
            </Fragment>
          );
        }
        if (item.type === 'form') {
          return (
            <Fragment key={item.itemId}>
              <ContentFormRenderer
                form={item}
                getChildren={getChildren}
                functionRegistry={functionRegistry}
                navigationRegistry={navigationRegistry}
                logAnalytics={logAnalytics}
              />
            </Fragment>
          );
        }
        if (item.type === 'section') {
          return (
            <Fragment key={item.itemId}>
              <RenderSection
                section={item}
                getChildren={getChildren}
                functionRegistry={functionRegistry}
                navigationRegistry={navigationRegistry}
                contentView={content}
              />
            </Fragment>
          );
        }
        return null;
      })}
    </Fragment>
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
