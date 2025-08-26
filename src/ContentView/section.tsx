import { Linking, Share, type ViewStyle, Pressable, View } from 'react-native';
import type { ContentSection } from '../types';
import { renderElement } from './element';

export const renderSection = (
  section: ContentSection,
  functionRegistry?: { [functionName: string]: (...args: any[]) => void }
) => {
  const containerStyles = section.containerStyles || {};

  const handleClick = () => {
    switch (section.clickAction?.actionType) {
      case 'link':
        // Handle link action
        Linking.canOpenURL(section.clickAction?.actionValue || '').then(
          (supported) => {
            if (supported) {
              Linking.openURL(section.clickAction?.actionValue || '');
            } else {
              console.log(
                "Don't know how to open URI: " +
                  section.clickAction?.actionValue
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
          message: section.shareOption?.message || '',
          url: section.shareOption?.url || '',
          title: section.shareOption?.title || '',
        });
        break;
      case 'props':
        // Handle props action - execute function from function registry
        if (section.clickAction?.actionValue && functionRegistry) {
          const functionName = section.clickAction.actionValue;
          const functionToCall = functionRegistry[functionName];

          if (functionToCall) {
            // Get custom props for this element
            // const elementProps = section.properties?.customProps || {};
            const args = [{}, section];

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

  // Sort elements by order
  const sortedElements = (section.elements || [])
    .filter((element) => element.isVisible)
    .sort((a, b) => a.order - b.order);

  // Apply container styles
  const sectionStyle: ViewStyle = {
    ...containerStyles,
    flexDirection: containerStyles.layout === 'column' ? 'column' : 'row',
    justifyContent: containerStyles.alignment || 'flex-start',
    alignItems:
      containerStyles.alignment === 'center' ? 'center' : 'flex-start',
    gap: containerStyles.gap || 16,
    padding: containerStyles.padding || 0,
    backgroundColor: containerStyles.backgroundColor || '#ffffff',
    borderRadius: containerStyles.borderRadius || 0,
    flexWrap: containerStyles.flexWrap || 'nowrap',
    // maxWidth: containerStyles.maxWidth || undefined,
  };

  return (
    <Pressable
      onPress={handleClick}
      key={section.id}
      style={[sectionStyle, section.customStyles]}
    >
      {sortedElements.map((element) => (
        <View key={element.id}>
          {renderElement(element, {}, functionRegistry)}
        </View>
      ))}
    </Pressable>
  );
};
