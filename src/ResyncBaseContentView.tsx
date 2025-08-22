/* eslint-disable react-native/no-inline-styles */
import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  FlatList,
  type StyleProp,
  type ViewStyle,
  Image,
} from 'react-native';
import type {
  ContentElement,
  ContentSection,
  ContentView,
  ContentList,
} from './types';
import { ResyncBase } from 'resyncbase';
import { getElementContent } from './utils';

/**
 * ResyncBase Content View Component
 * Renders dynamic content views in React Native apps
 */

interface ResyncBaseContentViewProps {
  contentViewName: string;
  renderOptions?: { [key: string]: any };
  onElementPress?: (element: any, type: string, action?: any) => void;
  onError?: (error: any) => void;
  onLoad?: (data: any) => void;
  style?: StyleProp<ViewStyle>;
  loadingComponent?: React.ReactNode;
  errorComponent?: React.ReactNode;
  emptyComponent?: React.ReactNode;
}

export const ResyncBaseContentView = ({
  contentViewName,
  renderOptions = {},
  onElementPress: _onElementPress,
  onError: _onError,
  onLoad: _onLoad,
  style,
  loadingComponent,
  errorComponent,
  emptyComponent,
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

  // Sort sections and lists by order
  const sortedSections = useMemo(
    () => (content?.sections || []).sort((a, b) => a.order - b.order),
    [content?.sections]
  );
  const lists = useMemo(
    () => (content?.lists || []).map((list) => ({ ...list, isList: true })),
    [content?.lists]
  );
  const allSections = useMemo(
    () =>
      [...sortedSections, ...lists]
        .filter((i) => i)
        .sort((a, b) => a?.order - b?.order),
    [sortedSections, lists]
  );

  //   const handleElementPress = React.useCallback(
  //     (element, type, action) => {
  //       if (onElementPress) {
  //         onElementPress(element, type, action);
  //       } else {
  //         // Default handling
  //         switch (type) {
  //           case 'button':
  //             if (action) {
  //               Alert.alert('Button Action', `Action: ${action}`);
  //             }
  //             break;
  //           case 'text':
  //           case 'icon':
  //             Alert.alert('Element Pressed', `${type} element: ${element.name}`);
  //             break;
  //         }
  //       }
  //     },
  //     [onElementPress]
  //   );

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
    (!content.sections && !content.lists) ||
    (content.sections?.length === 0 && content.lists?.length === 0)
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

  // Render list items with data binding
  const renderList = (list: ContentList) => {
    if (!list.items || list.items.length === 0) {
      return null;
    }

    const templateItem = list.items[0]; // Use first item as template
    if (!templateItem) return null;

    const hasData = list.data && list.data.length > 0;

    // console.log('hasData', JSON.stringify(templateItem.elements, null, 2));

    if (!hasData) {
      // Show template preview
      return (
        <View key={`list-${list.id}`} style={styles.templatePreview}>
          {templateItem.elements.map((element) => (
            <View key={`${element.id}-template`}>
              {renderElement(element, {})}
            </View>
          ))}
        </View>
      );
    }

    // Render with FlatList for better performance
    const renderListItem = ({
      item: dataItem,
      index,
    }: {
      item: Record<string, any>;
      index: number;
    }) => {
      return (
        <View
          key={`list-item-${index}`}
          style={{
            flexDirection: list.containerStyles?.layout,
            padding: list.containerStyles?.padding,
            justifyContent: list.containerStyles?.justifyContent,
            alignItems: list.containerStyles?.alignment,
            flexWrap: list.containerStyles?.flexWrap,
            maxWidth: list.containerStyles?.maxWidth,
            borderRadius: list.containerStyles?.borderRadius,
            backgroundColor: list.containerStyles?.backgroundColor,
          }}
        >
          {templateItem.elements.map((element) => (
            <View key={`${element.id}-${index}`}>
              {renderElement(element, dataItem)}
            </View>
          ))}
        </View>
      );
    };

    return (
      <FlatList
        data={list.data}
        renderItem={(i) => {
          return renderListItem({
            item: list?.data?.[i.index]!,
            index: i.index,
          });
          // return listViews
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          ...list.containerStyles,
          flexDirection: list.containerStyles?.layout,
          // gap: list.containerStyles?.gap,
          padding: list.containerStyles?.padding,
          justifyContent: list.containerStyles?.justifyContent || 'flex-start',
          alignItems: list.containerStyles?.alignment || 'flex-start',
          flexWrap: list.containerStyles?.flexWrap || 'nowrap',
          maxWidth: list.containerStyles?.maxWidth,
          borderRadius: list.containerStyles?.borderRadius,
          backgroundColor: list.containerStyles?.backgroundColor,
        }}
        ItemSeparatorComponent={() => (
          <View style={{ height: list?.containerStyles?.gap || 0 }} />
        )}
      />
    );
  };

  // Render content
  const renderSection = (section: ContentSection) => {
    const containerStyles = section.containerStyles || {};

    // Sort elements by order
    const sortedElements = (section.elements || [])
      .filter((element) => element.isVisible)
      .sort((a, b) => a.order - b.order);

    // Apply container styles
    const sectionStyle: ViewStyle = {
      flexDirection: containerStyles.layout === 'column' ? 'column' : 'row',
      justifyContent: containerStyles.alignment || 'flex-start',
      alignItems:
        containerStyles.alignment === 'center' ? 'center' : 'flex-start',
      gap: containerStyles.gap || 16,
      padding: containerStyles.padding || 0,
      backgroundColor: containerStyles.backgroundColor || '#ffffff',
      borderRadius: containerStyles.borderRadius || 0,
      borderWidth: containerStyles?.borderWidth || 0,
      borderColor: containerStyles?.borderColor || 'transparent',
      flexWrap: containerStyles.flexWrap || 'nowrap',
      maxWidth: containerStyles.maxWidth || undefined,
      marginBottom: containerStyles.margin || 0,
    };

    return (
      <View key={section.id} style={[sectionStyle, section.customStyles]}>
        {sortedElements.map((element) => (
          <View key={element.id}>{renderElement(element)}</View>
        ))}
      </View>
    );
  };

  const renderElement = (
    element: ContentElement,
    dataItem?: Record<string, any>
  ) => {
    if (!element.isVisible) return null;

    const styles = element.styles || {};
    const properties = element.properties || {};
    const elementContent = getElementContent(element, dataItem || {});

    switch (element.type) {
      case 'text':
        return (
          <Text
            style={{
              ...element.customStyles,
              ...{
                fontFamily: styles.fontFamily || 'System',
                fontSize: styles.fontSize || 14,
                fontWeight: styles.fontWeight || 'normal',
                color: styles.color,
              },
            }}
          >
            {elementContent}
          </Text>
        );

      case 'button':
        return (
          <TouchableOpacity
            key={element.id}
            style={[
              {
                backgroundColor: styles.backgroundColor,
                opacity: styles.opacity,
                padding: styles.padding,
                borderRadius: styles.borderRadius,
                borderWidth: styles.borderWidth,
                borderColor: styles.borderColor,
                width: Number(styles.width),
                height: Number(styles.height),
              },
            ]}
            onPress={() => {}}
          >
            <Text
              style={[
                {
                  fontSize: styles.fontSize || 14,
                  fontWeight: styles.fontWeight || 'normal',
                  fontFamily: styles.fontFamily || 'System',
                  color: styles.color,
                },
                element.customStyles,
              ]}
            >
              {elementContent}
            </Text>
          </TouchableOpacity>
        );

      case 'icon':
        // Determine icon size
        const iconSize = properties.iconSize || styles.fontSize || 24;
        const containerSize = iconSize + 16;

        if (properties.customSvg) {
          // Render custom SVG (placeholder for now)
          return (
            <TouchableOpacity
              key={element.id}
              style={[
                {
                  backgroundColor: styles.backgroundColor || 'transparent',
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: containerSize,
                  height: containerSize,
                },
                styles.customStyles,
              ]}
              onPress={() => {}}
            >
              <View
                style={{
                  width: iconSize,
                  height: iconSize,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={[
                    styles.iconText,
                    {
                      fontSize: iconSize * 0.8,
                      color: properties.iconColor || styles.color || '#000000',
                      textAlign: 'center',
                    },
                  ]}
                >
                  SVG
                </Text>
              </View>
            </TouchableOpacity>
          );
        } else {
          // Render icon library icon
          return (
            <TouchableOpacity
              key={element.id}
              style={[
                // baseStyle,
                {
                  backgroundColor: styles.backgroundColor || 'transparent',
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: containerSize,
                  height: containerSize,
                },
                styles.customStyles,
              ]}
              onPress={() => {}}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.iconText,
                  {
                    fontSize: iconSize,
                    color: properties.iconColor || styles.color || '#000000',
                    textAlign: 'center',
                  },
                ]}
              >
                {properties.iconName
                  ? properties.iconName.charAt(0).toUpperCase()
                  : 'I'}
              </Text>
            </TouchableOpacity>
          );
        }

      case 'image':
        return (
          <TouchableOpacity key={element.id} onPress={() => {}}>
            <Image
              source={{ uri: properties.imageUrl }}
              style={{
                ...element.customStyles,
                ...{
                  resizeMode: element.styles.objectFit || 'contain',
                  borderRadius: element.styles.borderRadius || 0,
                  borderWidth: element.styles.borderWidth || 0,
                  borderColor: element.styles.borderColor || 'transparent',
                },
              }}
              width={element.styles.width || 100}
              height={element.styles.height || 100}
            />
          </TouchableOpacity>
        );

      default:
        console.warn(`Unknown element type: ${element.type}`);
        return null;
    }
  };

  return (
    <View style={[style]}>
      {allSections.map((s) => {
        if (s.isList) {
          return <View key={s.id}>{renderList(s as ContentList)}</View>;
        }
        return <View key={s.id}>{renderSection(s as ContentSection)}</View>;
      })}
    </View>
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
