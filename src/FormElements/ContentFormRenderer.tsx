import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import type { ContentForm, ContentElement } from '../types';
import { FormRenderer } from './FormRenderer';
import { Formik } from 'formik';
import * as yup from 'yup';

interface ContentFormRendererProps {
  form: ContentForm;
  onSubmit?: (formData: Record<string, any>) => void;
}

export const ContentFormRenderer: React.FC<ContentFormRendererProps> = ({
  form,
  onSubmit,
}) => {
  const handleSubmit = async (values: Record<string, any>) => {
    console.log('values', values);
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

  const initialValues = useMemo(() => {
    return form.elements.reduce(
      (acc, element) => {
        acc[element.name!] = element.properties?.defaultValue || '';
        return acc;
      },
      {} as Record<string, any>
    );
  }, [form.elements]);

  const rules = form.elements.reduce(
    (acc, element) => {
      switch (element.properties?.inputMode) {
        case 'text':
        case 'email':
        case 'url':
        case 'search':
          let textRules = yup.string();
          if (element.name) {
            if (element.properties?.required) {
              textRules.required('This field is required');
              console.log('required ====?', textRules);
            }
            if (element.properties?.minLength) {
              textRules.min(
                element.properties.minLength,
                `Minimum length is ${element.properties.minLength}`
              );
            }
            if (element.properties?.maxLength) {
              textRules.max(
                element.properties.maxLength,
                `Maximum length is ${element.properties.maxLength}`
              );
            }
            if (element.properties?.pattern) {
              textRules.matches(
                new RegExp(element.properties.pattern),
                `Must match pattern ${element.properties.pattern}`
              );
            }
            if (element.properties.inputMode === 'email') {
              textRules.email(`Must be a valid email address`);
            }
            if (element.properties.inputMode === 'url') {
              textRules.url(`Must be a valid URL`);
            }
            if (element.properties.inputMode === 'search') {
              textRules.matches(/^\d+$/, `Must be a valid search query`);
            }
            acc[element.name] = textRules;
          }
          break;
        case 'numeric':
        case 'decimal':
          let numberRules = yup.number();
          if (element.name) {
            if (element.properties?.required) {
              numberRules.required('This field is required');
            }
            if (element.properties?.min) {
              numberRules.min(
                element.properties.min,
                `Must be greater than ${element.properties.min}`
              );
            }
            if (element.properties?.max) {
              numberRules.max(
                element.properties.max,
                `Must be less than ${element.properties.max}`
              );
            }
            if (element.properties.validationRules?.greaterThan) {
              numberRules.moreThan(
                element.properties.validationRules.greaterThan,
                `Must be greater than ${element.properties.validationRules.greaterThan}`
              );
            }
            if (element.properties.validationRules?.lessThan) {
              numberRules.lessThan(
                element.properties.validationRules.lessThan,
                `Must be less than ${element.properties.validationRules.lessThan}`
              );
            }
            acc[element.name] = numberRules;
          }
          break;
        default:
          break;
      }
      return acc;
    },
    {} as Record<string, yup.AnySchema>
  );

  // console.log('rules', rules);

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={handleSubmit}
      enableReinitialize
      validationSchema={yup.object().shape({
        ...rules,
      })}
    >
      {({
        handleSubmit,
        handleChange,
        handleBlur,
        values,
        errors,
        touched,
        isSubmitting,
      }) => {
        console.log('errors', errors, values, touched);
        return (
          <View style={[formStyles.container]}>
            {sortedElements.map((element) => (
              <FormRenderer
                key={element.id || element.name}
                element={element as ContentElement}
                value={values[element.name!]}
                onChange={handleChange(element.name)}
                onBlur={() => handleBlur(element.name)}
                onSubmit={handleSubmit}
                error={errors[element.name!] as string}
                touched={touched[element.name!] as boolean | undefined}
                disabled={isSubmitting}
                loading={isSubmitting}
              />
            ))}

            {/* <Button title="Submit" onPress={() => handleSubmit()} /> */}
          </View>
        );
      }}
    </Formik>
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
