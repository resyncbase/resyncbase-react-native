import { View, Pressable, FlatList, StyleSheet, Text } from 'react-native';
import type {
  ContentItem,
  ContentView,
  FunctionRegistry,
  NavigationRegistry,
  ListProperty,
  LogAnalytics,
} from '../types';
import { RenderSection } from './section';
import { onClick } from '../utils/onClick';
import { getLayoutStyles, getViewStyles } from '../utils/styleKeys';
import { Fragment } from 'react/jsx-runtime';

export const RenderList = ({
  list,
  getChildren,
  functionRegistry,
  navigationRegistry,
  logAnalytics,
  contentView,
}: {
  list: ContentItem;
  getChildren: (parentItemId: string) => ContentItem[];
  functionRegistry?: FunctionRegistry;
  navigationRegistry?: NavigationRegistry;
  logAnalytics?: LogAnalytics;
  contentView?: ContentView;
}) => {
  const listData = list.data as ListProperty;
  const hasData = listData.data && listData.data.length > 0;

  // Get template section (should be 1 section that contains elements or other sections)
  const templateSections = getChildren(list.itemId);
  const templateSection = templateSections[0]; // List should have exactly 1 template section

  const handleClick = (dataItem: Record<string, any>) => {
    const listDataWithClick = listData as any;
    onClick({
      clickAction: listDataWithClick?.clickAction || null,
      functionRegistry,
      navigationRegistry,
      dataItem,
    });
  };

  if (!hasData) {
    // Show template preview when no data
    return (
      <View key={`list-${list.itemId}`} style={styles.templatePreview}>
        {templateSection ? (
          <Fragment key={`${templateSection.itemId}-template`}>
            <RenderSection
              section={templateSection}
              getChildren={getChildren}
              functionRegistry={functionRegistry}
              navigationRegistry={navigationRegistry}
              logAnalytics={logAnalytics}
              contentView={contentView}
            />
          </Fragment>
        ) : (
          <Text style={styles.emptyText}>No template section found</Text>
        )}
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
          style={[
            ...[
              getLayoutStyles(listData.styles),
              getLayoutStyles(listData?.customStyles || {}),
            ],
            ...[
              getViewStyles(listData.styles),
              getViewStyles(listData?.customStyles || {}),
            ],
          ]}
          {...listData.customProps}
        >
          {templateSection ? (
            <Fragment key={`${templateSection.itemId}-${index}`}>
              <RenderSection
                section={templateSection}
                getChildren={getChildren}
                functionRegistry={functionRegistry}
                navigationRegistry={navigationRegistry}
                dataItem={dataItem}
                logAnalytics={logAnalytics}
                contentView={contentView}
              />
            </Fragment>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <FlatList
      data={listData.data}
      renderItem={renderListItem}
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      ItemSeparatorComponent={() => (
        <View style={{ height: listData?.styles?.gap || 0 }} />
      )}
      contentContainerStyle={{
        ...getLayoutStyles(listData.styles),
        ...getViewStyles(listData.styles),
      }}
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
