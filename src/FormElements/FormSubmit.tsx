import React from 'react';
import { Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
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
      style={[
        formStyles.button,
        {
          backgroundColor: isDisabled 
            ? '#ccc' 
            : (styles.backgroundColor || '#007AFF'),
          borderColor: styles.borderColor || 'transparent',
          borderWidth: styles.borderWidth || 0,
          borderRadius: styles.borderRadius || 8,
          padding: styles.padding || 16,
          margin: styles.margin || 0,
          width: styles.width || '100%',
          height: styles.height || 48,
          opacity: isDisabled ? 0.6 : 1,
        },
        element.customStyles,
      ]}
      onPress={handlePress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator 
          color={styles.color || '#fff'} 
          size="small" 
        />
      ) : (
        <Text style={[
          formStyles.buttonText,
          {
            fontSize: styles.fontSize || 16,
            fontWeight: styles.fontWeight || '600',
            color: styles.color || '#fff',
            textAlign: 'center',
          },
        ]}>
          {buttonText}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const formStyles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  buttonText: {
    textAlign: 'center',
  },
});
