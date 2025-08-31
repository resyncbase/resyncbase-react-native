import { Text, TouchableOpacity, Image } from 'react-native';
import type {
  ContentElement,
  FunctionRegistry,
  NavigationRegistry,
} from '../types';
import { getElementContent } from '../utils';
import { onClick } from '../utils/onClick';
import { ElementType } from '../types';
import { FormRenderer } from '../FormElements';

export const renderElement = (
  element: ContentElement,
  dataItem?: Record<string, any>,
  functionRegistry?: FunctionRegistry,
  navigationRegistry?: NavigationRegistry
) => {
  if (!element.isVisible) return null;

  const styles = element.styles || {};
  const properties = element.properties || {};
  const elementContent = getElementContent(element, dataItem || {});

  const handleClick = () => {
    onClick({
      clickAction: element?.clickAction || null,
      functionRegistry,
      navigationRegistry,
    });
  };

  switch (element.type) {
    case 'text':
      return (
        <Text
          style={{
            ...{
              fontFamily: styles.fontFamily || 'System',
              fontSize: styles.fontSize || 14,
              fontWeight: styles.fontWeight || 'normal',
              textTransform: styles.textTransform || 'none',
              fontStyle: styles.fontStyle || 'normal',
              color: styles.color,
            },
            ...element.customStyles,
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
              width: styles.width.toString().includes('%')
                ? styles.width
                : Number(styles.width),
              height: styles.height.toString().includes('%')
                ? styles.height
                : Number(styles.height),
              margin: styles.margin || 0,
            },
          ]}
          onPress={handleClick}
        >
          <Text
            style={[
              {
                fontSize: styles.fontSize || 14,
                fontWeight: styles.fontWeight || 'normal',
                fontFamily: styles.fontFamily || 'System',
                textTransform: styles.textTransform,
                fontStyle: styles.fontStyle,
                color: styles.color,
              } as Text['props']['style'],
            ]}
          >
            {elementContent}
          </Text>
        </TouchableOpacity>
      );

    case 'image':
      return (
        <TouchableOpacity key={element.id} onPress={handleClick}>
          <Image
            source={{ uri: properties.imageUrl }}
            style={{
              ...{
                resizeMode: element.styles.objectFit || 'contain',
                borderRadius: element.styles.borderRadius || 0,
                borderWidth: element.styles.borderWidth || 0,
                borderColor: element.styles.borderColor || 'transparent',
              },
              ...element.customStyles,
            }}
            width={element.styles.width || 100}
            height={element.styles.height || 100}
          />
        </TouchableOpacity>
      );

    // Form elements
    case ElementType.INPUT:
    case ElementType.SELECT:
    case ElementType.CHECKBOX:
    case ElementType.RADIO:
    case ElementType.TEXTAREA:
    case ElementType.FORM_SUBMIT:
      return (
        <FormRenderer
          element={element}
          value=""
          onChange={() => {}}
          onSubmit={() => {}}
        />
      );

    default:
      console.warn(`Unknown element type: ${element.type}`);
      return null;
  }
};
