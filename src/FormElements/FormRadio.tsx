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
    <View>
      {label && <Text style={[element.properties.labelStyle]}>{label}</Text>}

      {options.map((option) => (
        <TouchableOpacity
          key={option.value}
          onPress={() => handleSelect(option.value)}
          disabled={disabled || option.disabled}
          style={[
            element.styles,
            element.customStyles,
            (disabled || option.disabled) && formStyles.disabled,
            { flexDirection: 'row', alignItems: 'center', gap: 6 },
          ]}
        >
          <View
            style={[
              // eslint-disable-next-line react-native/no-inline-styles
              {
                borderColor: error ? '#ff0000' : '#ddd',
                borderRadius: 10,
                borderWidth: styles.borderWidth || 2,
                width: 20,
                height: 20,
                justifyContent: 'center',
                alignItems: 'center',
                // backgroundColor: 'gold',
              },
            ]}
          >
            {value === option.value && (
              <View
                style={[
                  {
                    backgroundColor: '#007AFF',
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                  },
                ]}
              />
            )}
          </View>

          <Text style={element.properties.labelStyle}>{option.label}</Text>
        </TouchableOpacity>
      ))}

      {error && touched && <Text style={formStyles.errorText}>{error}</Text>}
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
