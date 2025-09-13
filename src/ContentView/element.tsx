import { Text, TouchableOpacity, Image } from 'react-native';
import type {
  ContentItem,
  ContentView,
  FunctionRegistry,
  LogAnalytics,
  NavigationRegistry,
} from '../types';
import { getElementContent, getElementImageUrl } from '../utils';
import { onClick } from '../utils/onClick';
import { FormRenderer } from '../FormElements';
import {
  getImageWidthAndHeight,
  getLayoutStyles,
  getTextStyles,
  getViewStyles,
} from '../utils/styleKeys';

export const RenderElement = ({
  element,
  dataItem,
  functionRegistry,
  navigationRegistry,
  logAnalytics,
  contentView,
}: {
  element: ContentItem;
  dataItem?: Record<string, any>;
  functionRegistry?: FunctionRegistry;
  navigationRegistry?: NavigationRegistry;
  logAnalytics?: LogAnalytics;
  contentView?: ContentView;
}) => {
  if (!element.isVisible) return null;

  const elementData = element.data as any;
  const elementContent = getElementContent(element, dataItem || {});

  const handleClick = () => {
    onClick({
      clickAction: elementData?.clickAction || null,
      functionRegistry,
      navigationRegistry,
      dataItem: dataItem,
    });
  };

  switch (element.elementType) {
    case 'text':
      return (
        <Text
          style={[
            getTextStyles(elementData.styles),
            getTextStyles(elementData?.customStyles || {}),
            getViewStyles(elementData.styles),
            getViewStyles(elementData?.customStyles || {}),
          ]}
          {...elementData.customProps}
        >
          {elementContent}
        </Text>
      );

    case 'button':
      return (
        <TouchableOpacity
          key={element.itemId}
          style={[
            ...[
              getLayoutStyles(elementData.styles),
              getLayoutStyles(elementData?.customStyles || {}),
            ],
            ...[
              getViewStyles(elementData.styles),
              getViewStyles(elementData?.customStyles || {}),
            ],
          ]}
          onPress={handleClick}
          {...elementData.customProps}
        >
          <Text
            style={[
              // eslint-disable-next-line react-native/no-inline-styles
              { width: '100%', textAlign: 'center' },
              getTextStyles(elementData.styles),
              getTextStyles(elementData?.customStyles || {}),
            ]}
            {...elementData.customProps}
          >
            {elementContent}
          </Text>
        </TouchableOpacity>
      );

    case 'image':
      const imageUrl = getElementImageUrl(element, dataItem || {});

      return (
        <TouchableOpacity key={element.itemId} onPress={handleClick}>
          <Image
            source={{ uri: imageUrl }}
            style={[
              getImageWidthAndHeight(
                elementData.styles,
                elementData?.customStyles || {}
              ),
              getLayoutStyles(elementData.styles),
              getLayoutStyles(elementData?.customStyles || {}),
              getViewStyles(elementData.styles),
              getViewStyles(elementData?.customStyles || {}),
            ]}
            {...elementData.customProps}
          />
        </TouchableOpacity>
      );

    // Form elements
    case 'input':
    case 'select':
    case 'checkbox':
    case 'radio':
    case 'textarea':
      return (
        <FormRenderer
          element={element as any} // Cast to ContentElement for FormRenderer compatibility
          value=""
          onChange={() => {}}
          onSubmit={() => {}}
        />
      );

    default:
      console.warn(`Unknown element type: ${element.elementType}`);
      return null;
  }
};
