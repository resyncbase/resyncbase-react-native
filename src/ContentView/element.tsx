import { Text, TouchableOpacity, Image } from 'react-native';
import type {
  ContentItem,
  FunctionRegistry,
  NavigationRegistry,
} from '../types';
import { getElementContent } from '../utils';
import { onClick } from '../utils/onClick';
import { FormRenderer } from '../FormElements';
import {
  getLayoutStyles,
  getTextStyles,
  getViewStyles,
} from '../utils/styleKeys';

export const renderElement = (
  element: ContentItem,
  dataItem?: Record<string, any>,
  functionRegistry?: FunctionRegistry,
  navigationRegistry?: NavigationRegistry
) => {
  if (!element.isVisible) return null;

  const elementData = element.data as any;
  const properties = elementData.properties || {};
  const elementContent = getElementContent(element, dataItem || {});

  const handleClick = () => {
    onClick({
      clickAction: elementData?.clickAction || null,
      functionRegistry,
      navigationRegistry,
    });
  };

  switch (element.elementType) {
    case 'text':
      return (
        <Text
          style={[
            ...[
              getTextStyles(elementData.styles),
              getTextStyles(elementData?.customStyles || {}),
            ],
            ...[
              getViewStyles(elementData.styles),
              getViewStyles(elementData?.customStyles || {}),
            ],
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
              ...[
                getTextStyles(elementData.styles),
                getTextStyles(elementData?.customStyles || {}),
                { textAlign: 'center' },
              ],
            ]}
            {...elementData.customProps}
          >
            {elementContent}
          </Text>
        </TouchableOpacity>
      );

    case 'image':
      return (
        <TouchableOpacity key={element.itemId} onPress={handleClick}>
          <Image
            source={{ uri: properties.imageUrl }}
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
