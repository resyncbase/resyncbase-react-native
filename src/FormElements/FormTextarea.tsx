import React from 'react';
import { TextInput, Text, View, StyleSheet } from 'react-native';
import type { ContentElement } from '../types';

interface FormTextareaProps {
  element: ContentElement;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({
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
  const placeholder = properties.placeholder || '';
  const label = properties.label || element.name;
  const required = properties.required || false;
  const defaultValue = properties.defaultValue || '';
  const rows = properties.rows || 4;
  const cols = properties.cols || 50;
  const minLength = properties.minLength;
  const maxLength = properties.maxLength;

  const calculateHeight = () => {
    const baseHeight = 20; // Base height per row
    const padding = 24; // Top and bottom padding
    return Math.max(rows * baseHeight + padding, 80); // Minimum height of 80
  };

  return (
    <View>
      {label && <Text style={[element.properties.labelStyle]}>{label}</Text>}

      <TextInput
        style={[
          {
            // fontSize: styles.fontSize,
            // color: styles.color || '#333',
            // height: calculateHeight(),
            minHeight: 80,
          },
          element.styles,
          element.customStyles,
        ]}
        value={value}
        onChangeText={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        placeholderTextColor="#999"
        multiline
        numberOfLines={rows}
        textAlignVertical="top"
        editable={!disabled}
        maxLength={maxLength}
        scrollEnabled={true}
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
  textarea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#ff0000',
    fontSize: 14,
    marginTop: 4,
  },
  characterCount: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
});
