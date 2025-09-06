import React, { useMemo } from 'react';
import { View, Linking, Alert, ScrollView } from 'react-native';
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

  const initialValues = useMemo(() => {
    return formElements.reduce(
      (acc, element) => {
        const elementData = element.data as any;
        acc[element.name] = elementData.properties?.defaultValue || '';
        return acc;
      },
      {} as Record<string, any>
    );
  }, [formElements]);

  return (
    <Formik
      key={form.itemId}
      initialValues={initialValues}
      onSubmit={onSubmit}
      enableReinitialize
      validateOnMount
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
                onBlur={() => handleBlur(element.name)}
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
                onBlur={() => handleBlur(element.name)}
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
