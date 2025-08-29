import React from 'react';
import { TextInput, Text, View, StyleSheet } from 'react-native';
import type { ContentElement } from '../types';

interface FormInputProps {
  element: ContentElement;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

export const FormInput: React.FC<FormInputProps> = ({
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

  const inputMode = properties.inputMode;
  const placeholder = properties.placeholder || '';
  const label = properties.label || '';
  const required = properties.required || false;
  const secureTextEntry = properties.secureTextEntry;
  const defaultValue = properties.defaultValue || '';
  const minLength = properties.minLength;
  const maxLength = properties.maxLength;

  const getKeyboardType = () => {
    switch (inputMode) {
      case 'text':
        return 'default';
      case 'email':
        return 'email-address';
      case 'numeric':
        return 'numeric';
      case 'decimal':
        return 'decimal-pad';
      case 'tel':
        return 'phone-pad';
      case 'url':
        return 'url';
      case 'search':
        return 'default';
      default:
        return 'default';
    }
  };

  const getAutoCapitalize = () => {
    switch (inputMode) {
      case 'email':
        return 'none';
      default:
        return 'sentences';
    }
  };

  return (
    //@ts-ignore
    <View style={[formStyles.container, element.customStyles]}>
      {label && (
        <Text style={[formStyles.label, { color: styles.color || '#333' }]}>
          {label}
          {required && <Text style={formStyles.required}> *</Text>}
        </Text>
      )}

      <TextInput
        style={[
          formStyles.input,
          // eslint-disable-next-line react-native/no-inline-styles
          {
            fontSize: styles.fontSize || 16,
            color: styles.color || '#333',
            backgroundColor: styles.backgroundColor || '#fff',
            borderColor: error ? '#ff0000' : styles.borderColor || '#ddd',
            borderWidth: styles.borderWidth || 1,
            borderRadius: styles.borderRadius || 8,
            padding: styles.padding,
            margin: styles.margin || 0,
            // width: styles.width?.toString().includes('%')
            //   ? styles.width
            //   : Number(styles.width),
            // height: styles.height?.toString().includes('%')
            //   ? styles.height
            //   : Number(styles.height),
          },
        ]}
        value={value}
        onChangeText={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        placeholderTextColor="#999"
        secureTextEntry={secureTextEntry}
        keyboardType={getKeyboardType()}
        autoCapitalize={getAutoCapitalize()}
        autoCorrect={inputMode !== 'email'}
        editable={!disabled}
        maxLength={maxLength}
        multiline={false}
      />

      {error && touched && <Text style={formStyles.errorText}>{error}</Text>}
    </View>
  );
};

const formStyles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  required: {
    color: '#ff0000',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  errorText: {
    color: '#ff0000',
    fontSize: 14,
    marginTop: 4,
  },
});
