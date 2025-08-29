import React, { useState } from 'react';
import { Text, View, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native';
import type { ContentElement } from '../types';

interface FormSelectProps {
  element: ContentElement;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

export const FormSelect: React.FC<FormSelectProps> = ({
  element,
  value,
  onChange,
  onBlur,
  error,
  touched,
  disabled,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const properties = element.properties || {};
  const styles = element.styles || {};
  
  const placeholder = properties.placeholder || 'Select an option';
  const label = properties.label || element.name;
  const required = properties.required || false;
  const options = properties.options || [];
  const defaultValue = properties.defaultValue || '';

  const selectedOption = options.find(option => option.value === value);
  const displayValue = selectedOption ? selectedOption.label : placeholder;

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsVisible(false);
    if (onBlur) onBlur();
  };

  const openModal = () => {
    if (!disabled) {
      setIsVisible(true);
    }
  };

  return (
    <View style={[formStyles.container, element.customStyles]}>
      {label && (
        <Text style={[formStyles.label, { color: styles.color || '#333' }]}>
          {label}
          {required && <Text style={formStyles.required}> *</Text>}
        </Text>
      )}
      
      <TouchableOpacity
        style={[
          formStyles.select,
          {
            fontSize: styles.fontSize || 16,
            color: value ? (styles.color || '#333') : '#999',
            backgroundColor: styles.backgroundColor || '#fff',
            borderColor: error ? '#ff0000' : styles.borderColor || '#ddd',
            borderWidth: styles.borderWidth || 1,
            borderRadius: styles.borderRadius || 8,
            padding: styles.padding || 12,
            margin: styles.margin || 0,
            width: styles.width || '100%',
            height: styles.height || 48,
          },
          disabled && formStyles.disabled,
        ]}
        onPress={openModal}
        disabled={disabled}
      >
        <Text style={[
          formStyles.selectText,
          { color: value ? (styles.color || '#333') : '#999' }
        ]}>
          {displayValue}
        </Text>
        <Text style={formStyles.arrow}>▼</Text>
      </TouchableOpacity>
      
      {error && touched && (
        <Text style={formStyles.errorText}>{error}</Text>
      )}

      <Modal
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={formStyles.modalOverlay}>
          <View style={formStyles.modalContent}>
            <View style={formStyles.modalHeader}>
              <Text style={formStyles.modalTitle}>{label}</Text>
              <TouchableOpacity onPress={() => setIsVisible(false)}>
                <Text style={formStyles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    formStyles.option,
                    item.value === value && formStyles.selectedOption,
                  ]}
                  onPress={() => handleSelect(item.value)}
                >
                  <Text style={[
                    formStyles.optionText,
                    item.value === value && formStyles.selectedOptionText,
                  ]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
  select: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectText: {
    flex: 1,
    fontSize: 16,
  },
  arrow: {
    fontSize: 12,
    color: '#666',
  },
  disabled: {
    opacity: 0.5,
  },
  errorText: {
    color: '#ff0000',
    fontSize: 14,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '80%',
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    fontSize: 20,
    color: '#666',
  },
  option: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectedOption: {
    backgroundColor: '#f0f8ff',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  selectedOptionText: {
    color: '#007AFF',
    fontWeight: '500',
  },
});
