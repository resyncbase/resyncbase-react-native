import React from 'react';
import {
  Text,
  TouchableOpacity,
  ActivityIndicator,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import type { ContentElement } from '../types';

interface FormSubmitProps {
  element: ContentElement;
  onSubmit: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export const FormSubmit: React.FC<FormSubmitProps> = ({
  element,
  onSubmit,
  disabled,
  loading,
}) => {
  const properties = element.properties || {};
  const styles = element.styles || {};

  const buttonText = properties.buttonText || element.content || 'Submit';
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (!isDisabled) {
      onSubmit();
    }
  };

  return (
    <TouchableOpacity
      style={[styles as ViewStyle, element.customStyles as ViewStyle]}
      onPress={handlePress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={styles.color || '#fff'} size="small" />
      ) : (
        <Text
          style={[
            {
              fontSize: styles.fontSize,
              fontWeight: styles.fontWeight,
              color: styles.color,
            } as TextStyle,
          ]}
        >
          {buttonText}
        </Text>
      )}
    </TouchableOpacity>
  );
};
