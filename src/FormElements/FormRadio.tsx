import React from 'react';
import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import type { ContentElement } from '../types';

interface FormRadioProps {
  element: ContentElement;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

export const FormRadio: React.FC<FormRadioProps> = ({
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
  const options = properties.options || [];
  const defaultValue = properties.defaultValue || '';

  const handleSelect = (optionValue: string) => {
    if (!disabled) {
      onChange(optionValue);
      if (onBlur) onBlur();
    }
  };

  return (
    <View style={[formStyles.container, element.customStyles]}>
      {label && (
        <Text style={[formStyles.groupLabel, { color: styles.color || '#333' }]}>
          {label}
          {required && <Text style={formStyles.required}> *</Text>}
        </Text>
      )}
      
      {options.map((option) => (
        <TouchableOpacity
          key={option.value}
          style={[
            formStyles.radioContainer,
            disabled && formStyles.disabled,
          ]}
          onPress={() => handleSelect(option.value)}
          disabled={disabled || option.disabled}
        >
          <View style={[
            formStyles.radio,
            {
              borderColor: error ? '#ff0000' : styles.borderColor || '#ddd',
              borderWidth: styles.borderWidth || 2,
              width: styles.width || 20,
              height: styles.height || 20,
            },
          ]}>
            {value === option.value && (
              <View style={[
                formStyles.radioDot,
                {
                  backgroundColor: styles.backgroundColor || '#007AFF',
                  width: (styles.width || 20) * 0.6,
                  height: (styles.height || 20) * 0.6,
                },
              ]} />
            )}
          </View>
          
          <Text style={[
            formStyles.optionLabel,
            { color: styles.color || '#333' },
            option.disabled && formStyles.disabledOption,
          ]}>
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
      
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
  groupLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
  },
  required: {
    color: '#ff0000',
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radio: {
    borderWidth: 2,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioDot: {
    borderRadius: 5,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '400',
    flex: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  disabledOption: {
    color: '#999',
  },
  errorText: {
    color: '#ff0000',
    fontSize: 14,
    marginTop: 4,
  },
});
