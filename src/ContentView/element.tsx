import { Linking, Share, Text, TouchableOpacity, Image } from 'react-native';
import type { ContentElement } from '../types';
import { getElementContent } from '../utils';

export const renderElement = (
  element: ContentElement,
  dataItem?: Record<string, any>,
  functionRegistry?: { [functionName: string]: (...args: any[]) => void }
) => {
  if (!element.isVisible) return null;

  const styles = element.styles || {};
  const properties = element.properties || {};
  const elementContent = getElementContent(element, dataItem || {});

  const handleClick = () => {
    switch (element.clickAction?.actionType) {
      case 'link':
        // Handle link action
        Linking.canOpenURL(element.clickAction?.actionValue || '').then(
          (supported) => {
            if (supported) {
              Linking.openURL(element.clickAction?.actionValue || '');
            } else {
              console.log(
                "Don't know how to open URI: " +
                  element.clickAction?.actionValue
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
          message: element.shareOption?.message || '',
          url: element.shareOption?.url || '',
          title: element.shareOption?.title || '',
        });
        break;
      case 'props':
        // Handle props action - execute function from function registry
        if (element.clickAction?.actionValue && functionRegistry) {
          const functionName = element.clickAction.actionValue;
          const functionToCall = functionRegistry[functionName];

          if (functionToCall) {
            // Get custom props for this element
            const elementProps = element.properties?.customProps || {};
            const args = [elementProps, element];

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
              width: Number(styles.width),
              height: Number(styles.height),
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
              },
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

    default:
      console.warn(`Unknown element type: ${element.type}`);
      return null;
  }
};
