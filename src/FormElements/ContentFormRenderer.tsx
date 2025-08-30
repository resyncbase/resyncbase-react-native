import React, { useMemo } from 'react';
import { View, StyleSheet, Linking, Alert } from 'react-native';
import type {
  ContentForm,
  ContentElement,
  NavigationRegistry,
  FunctionRegistry,
} from '../types';
import { FormRenderer } from './FormRenderer';
import { Formik } from 'formik';
import * as yup from 'yup';

interface ContentFormRendererProps {
  form: ContentForm;
  functionRegistry?: FunctionRegistry;
  navigationRegistry?: NavigationRegistry;
}

export const ContentFormRenderer: React.FC<ContentFormRendererProps> = ({
  form,
  functionRegistry,
  navigationRegistry,
}) => {
  const onSubmit = async (values: Record<string, any>) => {
    if (form.submissionType === 'function') {
      const funcName = form.submissionSettings?.functionName;
      if (funcName && functionRegistry?.[funcName]) {
        functionRegistry?.[funcName](values);
      } else {
        console.warn(`Function "${funcName}" not found in function registry`);
      }
    } else if (form.submissionType === 'webhook') {
      const webhookUrl = form.submitUrl;
      if (webhookUrl) {
        try {
          const response = await fetch(webhookUrl, {
            method: 'POST',
            body: JSON.stringify(values),
          });
          if (response.ok) {
            if (form.submittedSuccessAction) {
              if (
                form.submittedSuccessAction?.type === 'in_app_navigate' &&
                form.submittedSuccessAction?.inAppNavigate?.routeName
              ) {
                switch (form.submittedSuccessAction?.inAppNavigate?.type) {
                  case 'navigate':
                    navigationRegistry?.navigate(
                      form.submittedSuccessAction?.inAppNavigate?.routeName!,
                      form.submittedSuccessAction?.inAppNavigate?.params
                    );
                    break;
                  case 'push':
                    navigationRegistry?.push(
                      form.submittedSuccessAction?.inAppNavigate?.routeName!,
                      form.submittedSuccessAction?.inAppNavigate?.params
                    );
                    break;
                  case 'goBack':
                    navigationRegistry?.goBack();
                    break;
                  default:
                    console.warn(
                      'Unknown navigation type:',
                      form.submittedSuccessAction?.inAppNavigate?.type
                    );
                }
              } else if (
                form.submittedSuccessAction?.type === 'out_app_navigate'
              ) {
                Linking.canOpenURL(
                  form.submittedSuccessAction?.outAppNavigate?.url!
                ).then((supported) => {
                  if (supported) {
                    Linking.openURL(
                      form.submittedSuccessAction?.outAppNavigate?.url!
                    );
                  }
                });
              } else if (
                form.submittedSuccessAction?.type === 'alert' &&
                form.submittedSuccessAction?.alertTitle &&
                form.submittedSuccessAction?.alertMessage
              ) {
                Alert.alert(
                  form.submittedSuccessAction.alertTitle,
                  form.submittedSuccessAction.alertMessage
                );
              }
            }
          } else {
            console.warn('Error submitting form:', response);
          }
        } catch (error) {
          console.warn('Error submitting form:', error);
          if (form.submittedErrorAction) {
            if (form.submittedErrorAction?.type === 'in_app_navigate') {
              switch (form.submittedErrorAction?.inAppNavigate?.type) {
                case 'navigate':
                  navigationRegistry?.navigate(
                    form.submittedErrorAction?.inAppNavigate?.routeName!,
                    form.submittedErrorAction?.inAppNavigate?.params
                  );
                  break;
                case 'push':
                  navigationRegistry?.push(
                    form.submittedErrorAction?.inAppNavigate?.routeName!,
                    form.submittedErrorAction?.inAppNavigate?.params
                  );
                  break;
                case 'goBack':
                  navigationRegistry?.goBack();
                  break;
                default:
                  console.warn(
                    'Unknown navigation type:',
                    form.submittedErrorAction?.inAppNavigate?.type
                  );
              }
            } else if (form.submittedErrorAction?.type === 'out_app_navigate') {
              Linking.canOpenURL(
                form.submittedErrorAction?.outAppNavigate?.url!
              ).then((supported) => {
                if (supported) {
                  Linking.openURL(
                    form.submittedErrorAction?.outAppNavigate?.url!
                  );
                }
              });
            } else if (form.submittedErrorAction?.type === 'alert') {
              Alert.alert(
                form.submittedErrorAction?.alertTitle!,
                form.submittedErrorAction?.alertMessage!
              );
            }
          }
        }
      } else {
        console.warn('Webhook URL not found');
      }
    }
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
      if (!element.name) return acc;

      const properties = element.properties || {};
      const validationRules = properties.validationRules || {};

      // Handle different element types
      switch (element.type) {
        case 'input':
          let inputRules = yup.string();

          // Required validation
          if (properties.required) {
            inputRules = inputRules.required('This field is required');
          }

          // Length validations
          if (properties.minLength) {
            inputRules = inputRules.min(
              properties.minLength,
              `Minimum length is ${properties.minLength}`
            );
          }
          if (properties.maxLength) {
            inputRules = inputRules.max(
              properties.maxLength,
              `Maximum length is ${properties.maxLength}`
            );
          }

          // Pattern validation
          if (properties.pattern) {
            try {
              inputRules = inputRules.matches(
                new RegExp(properties.pattern),
                validationRules.patternMessage ||
                  `Must match pattern ${properties.pattern}`
              );
            } catch (error) {
              console.warn('Invalid regex pattern:', properties.pattern);
            }
          }

          // Input type specific validations
          if (properties.inputMode === 'email') {
            inputRules = inputRules.email(
              validationRules.emailMessage || 'Must be a valid email address'
            );
          }
          if (properties.inputMode === 'url') {
            inputRules = inputRules.url(
              validationRules.urlMessage || 'Must be a valid URL'
            );
          }
          if (properties.inputMode === 'tel') {
            inputRules = inputRules.matches(
              /^[\+]?[1-9][\d]{0,15}$/,
              validationRules.telMessage || 'Must be a valid phone number'
            );
          }
          if (
            properties.inputMode === 'numeric' ||
            properties.inputMode === 'decimal'
          ) {
            inputRules = inputRules.matches(
              /^\d+(\.\d+)?$/,
              'Must be a valid number'
            );
          }

          // Custom validation rules
          if (
            validationRules.custom &&
            typeof validationRules.custom === 'function'
          ) {
            inputRules = inputRules.test(
              'custom',
              validationRules.message || 'Invalid value',
              validationRules.custom
            );
          }

          acc[element.name] = inputRules;
          break;

        case 'select':
        case 'radio':
          let selectRules = yup.string();

          if (properties.required) {
            selectRules = selectRules.required('This field is required');
          }

          if (properties.options && properties.options.length > 0) {
            const validValues = properties.options.map((opt) => opt.value);
            selectRules = selectRules.oneOf(
              validValues,
              'Please select a valid option'
            );
          }

          if (
            validationRules.custom &&
            typeof validationRules.custom === 'function'
          ) {
            selectRules = selectRules.test(
              'custom',
              validationRules.message || 'Invalid value',
              validationRules.custom
            );
          }

          acc[element.name] = selectRules;
          break;

        case 'checkbox':
          let checkboxRules = yup.boolean();

          if (properties.required) {
            checkboxRules = checkboxRules.oneOf(
              [true],
              'This field is required'
            );
          }

          if (
            validationRules.custom &&
            typeof validationRules.custom === 'function'
          ) {
            checkboxRules = checkboxRules.test(
              'custom',
              validationRules.message || 'Invalid value',
              validationRules.custom
            );
          }

          acc[element.name] = checkboxRules;
          break;

        case 'textarea':
          let textareaRules = yup.string();

          if (properties.required) {
            textareaRules = textareaRules.required('This field is required');
          }

          if (properties.minLength) {
            textareaRules = textareaRules.min(
              properties.minLength,
              `Minimum length is ${properties.minLength}`
            );
          }
          if (properties.maxLength) {
            textareaRules = textareaRules.max(
              properties.maxLength,
              `Maximum length is ${properties.maxLength}`
            );
          }

          if (
            validationRules.custom &&
            typeof validationRules.custom === 'function'
          ) {
            textareaRules = textareaRules.test(
              'custom',
              validationRules.message || 'Invalid value',
              validationRules.custom
            );
          }

          acc[element.name] = textareaRules;
          break;

        default:
          // Default to string validation for unknown types
          if (properties.required) {
            acc[element.name] = yup.string().required('This field is required');
          }
          break;
      }

      return acc;
    },
    {} as Record<string, yup.AnySchema>
  );

  console.log('rules', rules);

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={onSubmit}
      enableReinitialize
      validateOnMount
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
                onBlur={() => {
                  console.log('onBlur', element.name);
                  handleBlur(element.name);
                }}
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
