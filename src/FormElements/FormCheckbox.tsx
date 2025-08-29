import React from 'react';
import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import type { ContentElement } from '../types';

interface FormCheckboxProps {
  element: ContentElement;
  value: boolean;
  onChange: (value: boolean) => void;
  onBlur?: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

export const FormCheckbox: React.FC<FormCheckboxProps> = ({
  element,
  value,
  onChange,
  onBlur,
  error,
  touched,
  disabled,
}) => {
  const properties = element.properties || {};
  const styles = element.styles || {};
  
  const label = properties.label || element.name;
  const required = properties.required || false;
  const defaultValue = properties.defaultValue || false;

  const handleToggle = () => {
    if (!disabled) {
      onChange(!value);
      if (onBlur) onBlur();
    }
  };

  return (
    <View style={[formStyles.container, element.customStyles]}>
      <TouchableOpacity
        style={formStyles.checkboxContainer}
        onPress={handleToggle}
        disabled={disabled}
      >
        <View style={[
          formStyles.checkbox,
          {
            borderColor: error ? '#ff0000' : styles.borderColor || '#ddd',
            borderWidth: styles.borderWidth || 2,
            borderRadius: styles.borderRadius || 4,
            backgroundColor: value ? (styles.backgroundColor || '#007AFF') : '#fff',
            width: styles.width || 20,
            height: styles.height || 20,
          },
          disabled && formStyles.disabled,
        ]}>
          {value && (
            <Text style={[
              formStyles.checkmark,
              { color: styles.color || '#fff' }
            ]}>
              ✓
            </Text>
          )}
        </View>
        
        <View style={formStyles.labelContainer}>
          <Text style={[
            formStyles.label,
            { color: styles.color || '#333' }
          ]}>
            {label}
            {required && <Text style={formStyles.required}> *</Text>}
          </Text>
        </View>
      </TouchableOpacity>
      
      {error && touched && (
        <Text style={formStyles.errorText}>{error}</Text>
      )}
    </View>
  );
};

const formStyles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkmark: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  labelContainer: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '400',
  },
  required: {
    color: '#ff0000',
  },
  disabled: {
    opacity: 0.5,
  },
  errorText: {
    color: '#ff0000',
    fontSize: 14,
    marginTop: 4,
    marginLeft: 32,
  },
});
