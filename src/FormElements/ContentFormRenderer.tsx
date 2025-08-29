import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { ContentForm, ContentElement } from '../types';
import { FormRenderer } from './FormRenderer';

interface ContentFormRendererProps {
  form: ContentForm;
  onSubmit?: (formData: Record<string, any>) => void;
}

export const ContentFormRenderer: React.FC<ContentFormRendererProps> = ({
  form,
  onSubmit,
}) => {
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    'idle' | 'success' | 'error'
  >('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const handleFieldChange = (fieldName: string, value: any) => {
    setFormValues((prev) => ({
      ...prev,
      [fieldName]: value,
    }));

    // Clear error when user starts typing
    if (errors[fieldName]) {
      setErrors((prev) => ({
        ...prev,
        [fieldName]: '',
      }));
    }
  };

  const handleFieldBlur = (fieldName: string) => {
    setTouched((prev) => ({
      ...prev,
      [fieldName]: true,
    }));
  };

  console.log('formValues', formValues);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    form.elements.forEach((element) => {
      if (element.name && element.properties?.required) {
        const value = formValues[element.name];
        if (!value || (typeof value === 'string' && value.trim() === '')) {
          newErrors[element.name] = 'This field is required';
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      if (onSubmit) {
        await onSubmit(formValues);
        setSubmitStatus('success');
        setSubmitMessage('Form submitted successfully!');

        // Reset form after successful submission
        setTimeout(() => {
          setFormValues({});
          setTouched({});
          setSubmitStatus('idle');
          setSubmitMessage('');
        }, 3000);
      } else {
        // Default submission logic
        if (form.submitUrl) {
          const response = await fetch(form.submitUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(formValues),
          });

          if (response.ok) {
            setSubmitStatus('success');
            setSubmitMessage('Form submitted successfully!');
          } else {
            throw new Error('Submission failed');
          }
        } else {
          setSubmitStatus('success');
          setSubmitMessage('Form submitted successfully!');
        }
      }
    } catch (error) {
      setSubmitStatus('error');
      setSubmitMessage('Failed to submit form. Please try again.');
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFieldValue = (element: ContentElement): any => {
    if (!element.name) return '';

    const value = formValues[element.name];
    if (value !== undefined) return value;

    // Return default value if available
    return element.properties?.defaultValue || '';
  };

  const getFieldError = (element: ContentElement): string | undefined => {
    if (!element.name) return undefined;
    return errors[element.name];
  };

  const isFieldTouched = (element: ContentElement): boolean => {
    if (!element.name) return false;
    return touched[element.name] || false;
  };

  // if (!form.isActive) {
  //   return (
  //     <View style={formStyles.container}>
  //       <Text style={formStyles.inactiveMessage}>
  //         This form is currently inactive.
  //       </Text>
  //     </View>
  //   );
  // }

  const sortedElements = form.elements.sort(
    (a, b) => (a.order || 0) - (b.order || 0)
  );

  return (
    <View style={[formStyles.container]}>
      {sortedElements.map((element) => (
        <FormRenderer
          key={element.id || element.name}
          element={element as ContentElement}
          value={getFieldValue(element as ContentElement)}
          onChange={(value) => handleFieldChange(element.name || '', value)}
          onBlur={() => handleFieldBlur(element.name || '')}
          onSubmit={handleSubmit}
          error={getFieldError(element as ContentElement)}
          touched={isFieldTouched(element as ContentElement)}
          disabled={isSubmitting}
          loading={isSubmitting}
        />
      ))}

      {submitStatus === 'success' && (
        <View style={formStyles.successContainer}>
          <Text style={formStyles.successText}>{submitMessage}</Text>
        </View>
      )}

      {submitStatus === 'error' && (
        <View style={formStyles.errorContainer}>
          <Text style={formStyles.errorText}>{submitMessage}</Text>
        </View>
      )}
    </View>
  );
};

const formStyles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  formDescription: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    lineHeight: 22,
  },
  inactiveMessage: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  successContainer: {
    backgroundColor: '#d4edda',
    borderColor: '#c3e6cb',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  successText: {
    color: '#155724',
    fontSize: 14,
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  errorText: {
    color: '#721c24',
    fontSize: 14,
    textAlign: 'center',
  },
});
