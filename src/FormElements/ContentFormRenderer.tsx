import React, { useMemo } from 'react';
import { View, Linking, Alert, ScrollView } from 'react-native';
import * as Yup from 'yup';
import type {
  ContentItem,
  NavigationRegistry,
  FunctionRegistry,
  FormProperty,
} from '../types';
import { FormRenderer } from './FormRenderer';
import { Formik } from 'formik';
import { getLayoutStyles, getViewStyles } from '../utils/styleKeys';

interface ContentFormRendererProps {
  form: ContentItem;
  getChildren: (parentItemId: string) => ContentItem[];
  functionRegistry?: FunctionRegistry;
  navigationRegistry?: NavigationRegistry;
}

export const ContentFormRenderer: React.FC<ContentFormRendererProps> = ({
  form,
  getChildren,
  functionRegistry,
  navigationRegistry,
}) => {
  const formData = form.data as FormProperty;

  // Get child elements of this form
  const formElements = getChildren(form.itemId);

  const onSubmit = async (values: Record<string, any>) => {
    if (formData.submissionType === 'function') {
      const funcName = formData.submissionSettings?.functionName;
      if (funcName && functionRegistry?.[funcName]) {
        functionRegistry?.[funcName](values);
      } else {
        console.warn(`Function "${funcName}" not found in function registry`);
      }
    } else if (formData.submissionType === 'webhook') {
      const webhookUrl = formData.submitUrl;
      if (webhookUrl) {
        try {
          const response = await fetch(webhookUrl, {
            method: 'POST',
            body: JSON.stringify(values),
          });
          if (response.ok) {
            if (formData.submittedSuccessAction) {
              if (
                formData.submittedSuccessAction?.type === 'in_app_navigate' &&
                formData.submittedSuccessAction?.inAppNavigate?.routeName
              ) {
                switch (formData.submittedSuccessAction?.inAppNavigate?.type) {
                  case 'navigate':
                    navigationRegistry?.navigate(
                      formData.submittedSuccessAction?.inAppNavigate
                        ?.routeName!,
                      formData.submittedSuccessAction?.inAppNavigate?.params
                    );
                    break;
                  case 'push':
                    navigationRegistry?.push(
                      formData.submittedSuccessAction?.inAppNavigate
                        ?.routeName!,
                      formData.submittedSuccessAction?.inAppNavigate?.params
                    );
                    break;
                  case 'goBack':
                    navigationRegistry?.goBack();
                    break;
                  default:
                    console.warn(
                      'Unknown navigation type:',
                      formData.submittedSuccessAction?.inAppNavigate?.type
                    );
                }
              } else if (
                formData.submittedSuccessAction?.type === 'out_app_navigate'
              ) {
                Linking.canOpenURL(
                  formData.submittedSuccessAction?.outAppNavigate?.url!
                ).then((supported) => {
                  if (supported) {
                    Linking.openURL(
                      formData.submittedSuccessAction?.outAppNavigate?.url!
                    );
                  }
                });
              } else if (
                formData.submittedSuccessAction?.type === 'alert' &&
                formData.submittedSuccessAction?.alertTitle &&
                formData.submittedSuccessAction?.alertMessage
              ) {
                Alert.alert(
                  formData.submittedSuccessAction.alertTitle,
                  formData.submittedSuccessAction.alertMessage
                );
              }
            }
          } else {
            console.warn('Error submitting form:', response);
          }
        } catch (error) {
          console.warn('Error submitting form:', error);
          if (formData.submittedErrorAction) {
            if (formData.submittedErrorAction?.type === 'in_app_navigate') {
              switch (formData.submittedErrorAction?.inAppNavigate?.type) {
                case 'navigate':
                  navigationRegistry?.navigate(
                    formData.submittedErrorAction?.inAppNavigate?.routeName!,
                    formData.submittedErrorAction?.inAppNavigate?.params
                  );
                  break;
                case 'push':
                  navigationRegistry?.push(
                    formData.submittedErrorAction?.inAppNavigate?.routeName!,
                    formData.submittedErrorAction?.inAppNavigate?.params
                  );
                  break;
                case 'goBack':
                  navigationRegistry?.goBack();
                  break;
                default:
                  console.warn(
                    'Unknown navigation type:',
                    formData.submittedErrorAction?.inAppNavigate?.type
                  );
              }
            } else if (
              formData.submittedErrorAction?.type === 'out_app_navigate'
            ) {
              Linking.canOpenURL(
                formData.submittedErrorAction?.outAppNavigate?.url!
              ).then((supported) => {
                if (supported) {
                  Linking.openURL(
                    formData.submittedErrorAction?.outAppNavigate?.url!
                  );
                }
              });
            } else if (formData.submittedErrorAction?.type === 'alert') {
              Alert.alert(
                formData.submittedErrorAction?.alertTitle!,
                formData.submittedErrorAction?.alertMessage!
              );
            }
          }
        }
      } else {
        console.warn('Webhook URL not found');
      }
    }
  };

  // Sort form elements by order
  const sortedElements = formElements.sort((a, b) => a.order - b.order);

  const elementWithValidationRules = formElements.filter((element) => {
    const elementData = element.data as FormProperty;
    return (
      elementData?.required ||
      elementData?.minLength ||
      elementData?.maxLength ||
      elementData?.min !== undefined ||
      elementData?.max !== undefined ||
      elementData?.pattern ||
      (elementData?.validationRules &&
        Object.keys(elementData.validationRules).length > 0)
    );
  });

  const initialValues = useMemo(() => {
    return formElements
      .filter((element) =>
        ['input', 'select', 'checkbox', 'radio', 'textarea'].includes(
          element.elementType as string
        )
      )
      .reduce(
        (acc, element) => {
          const elementData = element.data as FormProperty;

          // Set appropriate default values based on element type
          if (
            element.elementType === 'checkbox' ||
            element.elementType === 'radio'
          ) {
            acc[element.name] = elementData?.defaultValue || false;
          } else if (element.elementType === 'select') {
            acc[element.name] = elementData?.defaultValue || '';
          } else {
            acc[element.name] = elementData?.defaultValue || '';
          }
          return acc;
        },
        {} as Record<string, any>
      );
  }, [formElements]);

  const validationSchema = useMemo(() => {
    return elementWithValidationRules.reduce(
      (acc, element) => {
        const elementData = element.data as FormProperty;

        if (!element.name) return acc;

        switch (elementData?.inputMode) {
          case 'text':
          case 'email':
          case 'url':
          case 'search':
            let textRules = Yup.string();

            if (elementData?.required) {
              textRules = textRules.required('This field is required');
            }
            if (elementData?.minLength) {
              textRules = textRules.min(
                elementData.minLength,
                `Minimum length is ${elementData.minLength}`
              );
            }
            if (elementData?.maxLength) {
              textRules = textRules.max(
                elementData.maxLength,
                `Maximum length is ${elementData.maxLength}`
              );
            }
            if (elementData?.pattern) {
              textRules = textRules.matches(
                new RegExp(elementData.pattern),
                `Must match pattern ${elementData.pattern}`
              );
            }
            if (elementData.inputMode === 'email') {
              textRules = textRules.email(`Must be a valid email address`);
            }
            if (elementData.inputMode === 'url') {
              textRules = textRules.url(`Must be a valid URL`);
            }
            if (elementData.inputMode === 'search') {
              textRules = textRules.matches(
                /^\d+$/,
                `Must be a valid search query`
              );
            }
            acc[element.name] = textRules;
            break;

          case 'numeric':
          case 'decimal':
            let numberRules = Yup.number();

            if (elementData?.required) {
              numberRules = numberRules.required('This field is required');
            }
            if (elementData?.min !== undefined) {
              numberRules = numberRules.min(
                elementData.min,
                `Must be greater than or equal to ${elementData.min}`
              );
            }
            if (elementData?.max !== undefined) {
              numberRules = numberRules.max(
                elementData.max,
                `Must be less than or equal to ${elementData.max}`
              );
            }
            if (elementData?.validationRules?.greaterThan) {
              numberRules = numberRules.moreThan(
                elementData.validationRules.greaterThan,
                `Must be greater than ${elementData.validationRules.greaterThan}`
              );
            }
            if (elementData?.validationRules?.lessThan) {
              numberRules = numberRules.lessThan(
                elementData.validationRules.lessThan,
                `Must be less than ${elementData.validationRules.lessThan}`
              );
            }
            acc[element.name] = numberRules;
            break;

          default:
            // For other element types, create basic validation if required
            if (elementData?.required) {
              acc[element.name] = Yup.string().required(
                'This field is required'
              );
            }
            break;
        }
        return acc;
      },
      {} as Record<string, Yup.AnySchema>
    );
  }, [elementWithValidationRules]);

  return (
    <Formik
      key={form.itemId}
      initialValues={initialValues}
      onSubmit={onSubmit}
      enableReinitialize
      // validateOnMount
      validationSchema={Yup.object().shape({
        ...validationSchema,
      })}
    >
      {({
        handleSubmit,
        handleChange,
        handleBlur,
        setFieldTouched,
        values,
        errors,
        touched,
        isSubmitting,
      }) => {
        console.log('errors', errors, touched);
        return form.isScrollable ? (
          <ScrollView
            // showsHorizontalScrollIndicator={false}
            // showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            contentContainerStyle={[
              ...[
                getLayoutStyles(formData.styles),
                getLayoutStyles(formData?.customStyles || {}),
              ],
              ...[
                getViewStyles(formData.styles),
                getViewStyles(formData?.customStyles || {}),
              ],
            ]}
          >
            {sortedElements.map((element) => (
              <FormRenderer
                key={element.itemId}
                element={element as any} // Cast to ContentElement for now
                value={values[element.name]}
                onChange={handleChange(element.name)}
                onBlur={() => setFieldTouched(element.name)}
                onSubmit={handleSubmit}
                error={errors[element.name] as string}
                touched={touched[element.name] as boolean | undefined}
                disabled={isSubmitting}
                loading={isSubmitting}
              />
            ))}
          </ScrollView>
        ) : (
          <View
            style={[
              ...[
                getLayoutStyles(formData.styles),
                getLayoutStyles(formData?.customStyles || {}),
              ],
              ...[
                getViewStyles(formData.styles),
                getViewStyles(formData?.customStyles || {}),
                // { width: '100%', backgroundColor: 'red' },
              ],
            ]}
          >
            {sortedElements.map((element) => (
              <FormRenderer
                key={element.itemId}
                element={element as any} // Cast to ContentElement for now
                value={values[element.name]}
                onChange={handleChange(element.name)}
                onBlur={() => setFieldTouched(element.name)}
                onSubmit={handleSubmit}
                error={errors[element.name] as string}
                touched={touched[element.name] as boolean | undefined}
                disabled={isSubmitting}
                loading={isSubmitting}
              />
            ))}
          </View>
        );
      }}
    </Formik>
  );
};
