import {
  Linking,
  Share,
  View,
  Pressable,
  FlatList,
  StyleSheet,
} from 'react-native';
import type { ContentList } from '../types';
import { renderElement } from './element';

export const renderList = (
  list: ContentList,
  functionRegistry?: { [functionName: string]: (...args: any[]) => void }
) => {
  if (!list.items || list.items.length === 0) {
    return null;
  }

  const templateItem = list.items[0]; // Use first item as template
  if (!templateItem) return null;

  const hasData = list.data && list.data.length > 0;

  const handleClick = (dataItem: Record<string, any>) => {
    switch (list.clickAction?.actionType) {
      case 'link':
        // Handle link action
        Linking.canOpenURL(list.clickAction?.actionValue || '').then(
          (supported) => {
            if (supported) {
              Linking.openURL(list.clickAction?.actionValue || '');
            } else {
              console.log(
                "Don't know how to open URI: " + list.clickAction?.actionValue
              );
            }
          }
        );
        break;
      case 'navigate':
        // Handle navigate action
        break;
      case 'share':
        // Handle share action
        Share.share({
          message: list.shareOption?.message || '',
          url: list.shareOption?.url || '',
          title: list.shareOption?.title || '',
        });
        break;
      case 'props':
        // Handle props action - execute function from function registry
        if (list.clickAction?.actionValue && functionRegistry) {
          const functionName = list.clickAction.actionValue;
          const functionToCall = functionRegistry[functionName];

          if (functionToCall) {
            // Get custom props for this element
            // const elementProps = section.properties?.customProps || {};
            const args = [{}, dataItem];

            // Call the registered function
            functionToCall(...args);
          } else {
            console.warn(
              `Function "${functionName}" not found in function registry`
            );
          }
        }
        break;
      default: {
        // Handle default action
      }
    }
  };

  // console.log('hasData', JSON.stringify(templateItem.elements, null, 2));

  if (!hasData) {
    // Show template preview
    return (
      <View key={`list-${list.id}`} style={styles.templatePreview}>
        {templateItem.elements.map((element) => (
          <View key={`${element.id}-template`}>
            {renderElement(element, {}, functionRegistry)}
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
      <Pressable onPress={() => handleClick(dataItem)}>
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
              {renderElement(element, dataItem, functionRegistry)}
            </View>
          ))}
        </View>
      </Pressable>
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
