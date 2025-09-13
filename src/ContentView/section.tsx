/* eslint-disable react-native/no-inline-styles */
import { ImageBackground, Pressable, ScrollView, View } from 'react-native';
import type {
  ContentItem,
  FunctionRegistry,
  LogAnalytics,
  NavigationRegistry,
  SectionProperty,
} from '../types';
import { renderElement } from './element';
import { onClick } from '../utils/onClick';
import { Fragment } from 'react/jsx-runtime';
import { getLayoutStyles, getViewStyles } from '../utils/styleKeys';

export const renderSection = (
  section: ContentItem,
  getChildren: (parentItemId: string) => ContentItem[],
  functionRegistry?: FunctionRegistry,
  navigationRegistry?: NavigationRegistry,
  dataItem?: Record<string, any>,
  logAnalytics?: LogAnalytics
) => {
  const sectionData = section.data as SectionProperty;

  const handleClick = (itemData?: Record<string, any>) => {
    onClick({
      clickAction: sectionData?.clickAction || null,
      functionRegistry,
      navigationRegistry,
      dataItem: itemData || dataItem,
    });
  };

  // Get child elements of this section
  const children = getChildren(section.itemId);

  // Check if section is scrollable
  const isScrollable = section.isScrollable;
  const scrollOptions = sectionData.scrollOptions || { scrollType: 'vertical' };

  // Render children
  const renderChildren = () => (
    <>
      {children.map((child) => (
        <Fragment key={child.itemId}>
          {renderElement(
            child,
            dataItem || {},
            functionRegistry,
            navigationRegistry,
            logAnalytics
          )}
        </Fragment>
      ))}
    </>
  );

  if (sectionData.backgroundImage) {
    return (
      <ImageBackground
        source={{ uri: sectionData.backgroundImage }}
        style={{
          borderRadius: sectionData.styles?.borderRadius || 0,
          overflow: 'hidden',
        }}
        resizeMode={sectionData?.customStyles?.resizeMode || 'cover'}
      >
        <View
          style={[
            getLayoutStyles(sectionData.styles),
            getLayoutStyles(sectionData?.customStyles || {}),
            getViewStyles(sectionData.styles),
            getViewStyles(sectionData?.customStyles || {}),
            {
              backgroundColor: 'transparent', // Ensure background is transparent when using ImageBackground
            },
          ]}
          {...section.data.customProps}
        >
          {renderChildren()}
        </View>
      </ImageBackground>
    );
  }

  // If scrollable, wrap in ScrollView
  if (isScrollable) {
    return (
      <ScrollView
        horizontal={scrollOptions.scrollType === 'horizontal'}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          getLayoutStyles(sectionData.styles),
          getLayoutStyles(sectionData?.customStyles || {}),
          getViewStyles(sectionData.styles),
          getViewStyles(sectionData?.customStyles || {}),
        ]}
        {...section.data.customProps}
      >
        {renderChildren()}
      </ScrollView>
    );
  }

  // Non-scrollable section
  return (
    <Pressable
      onPress={() => handleClick()}
      key={section.itemId}
      style={[
        getLayoutStyles(sectionData.styles),
        getLayoutStyles(sectionData?.customStyles || {}),
        getViewStyles(sectionData.styles),
        getViewStyles(sectionData?.customStyles || {}),
      ]}
      {...section.data.customProps}
    >
      {renderChildren()}
    </Pressable>
  );
};
