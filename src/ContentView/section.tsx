import { type ViewStyle, Pressable, View } from 'react-native';
import type {
  ContentSection,
  FunctionRegistry,
  NavigationRegistry,
} from '../types';
import { renderElement } from './element';
import { onClick } from '../utils/onClick';

export const renderSection = (
  section: ContentSection,
  functionRegistry?: FunctionRegistry,
  navigationRegistry?: NavigationRegistry
) => {
  const containerStyles = section.containerStyles || {};

  // Sort elements by order
  const sortedElements = (section.elements || [])
    .filter((element) => element.isVisible)
    .sort((a, b) => a.order - b.order);

  const handleClick = () => {
    onClick({
      clickAction: section?.clickAction || null,
      functionRegistry,
      navigationRegistry,
    });
  };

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
