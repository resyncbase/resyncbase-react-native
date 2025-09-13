/* eslint-disable react-native/no-inline-styles */
import React, { useMemo } from 'react';
import { View, Linking, Alert, ImageBackground } from 'react-native';
import * as Yup from 'yup';
import type {
  ContentItem,
  NavigationRegistry,
  FunctionRegistry,
  FormProperty,
  LogAnalytics,
} from '../types';
import { FormRenderer } from './FormRenderer';
import { Formik } from 'formik';
import { getLayoutStyles, getViewStyles } from '../utils/styleKeys';
import { Pressable, ScrollView } from 'react-native';
import { Fragment } from 'react/jsx-runtime';
import { onClick } from '../utils/onClick';
import type { SectionProperty } from '../types';
import { RenderElement } from '../ContentView/element';

// Specialized section renderer for forms that can handle form elements with form state
const RenderFormSection = ({
  section,
  getChildren,
  formValues,
  formHandlers,
  formState,
  functionRegistry,
  navigationRegistry,
}: {
  section: ContentItem;
  getChildren: (parentItemId: string) => ContentItem[];
  formValues: Record<string, any>;
  formHandlers: {
    handleChange: (field: string) => (value: any) => void;
    handleBlur: (field: string) => () => void;
    handleSubmit: () => void;
    setFieldTouched: (field: string) => void;
  };
  formState: {
    errors: Record<string, any>;
    touched: Record<string, any>;
    isSubmitting: boolean;
  };
  functionRegistry?: FunctionRegistry;
  navigationRegistry?: NavigationRegistry;
}) => {
  const sectionData = section.data as SectionProperty;

  const handleClick = () => {
    onClick({
      clickAction: sectionData?.clickAction || null,
      functionRegistry,
      navigationRegistry,
    });
  };

  // Get child elements of this section
  const children = getChildren(section.itemId);

  // Check if section is scrollable
  const isScrollable = section.isScrollable;
  const scrollOptions = sectionData.scrollOptions || { scrollType: 'vertical' };
  const backgroundImage = sectionData.backgroundImage;

  // Render children with form state
  const renderChildren = () => (
    <>
      {children.map((child) => (
        <Fragment key={child.itemId}>
          {child.type === 'section' ? (
            // Recursively render nested sections
            <RenderFormSection
              section={child}
              getChildren={getChildren}
              formValues={formValues}
              formHandlers={formHandlers}
              formState={formState}
              functionRegistry={functionRegistry}
              navigationRegistry={navigationRegistry}
            />
          ) : [
              'input',
              'select',
              'checkbox',
              'radio',
              'textarea',
              'button',
            ].includes(child.elementType as string) ? (
            // Render form element with form state
            <FormRenderer
              key={child.itemId}
              element={child as any}
              value={formValues[child.name]}
              onChange={formHandlers.handleChange(child.name)}
              onBlur={() => formHandlers.setFieldTouched(child.name)}
              onSubmit={formHandlers.handleSubmit}
              error={formState.errors[child.name] as string}
              touched={formState.touched[child.name] as boolean | undefined}
              disabled={formState.isSubmitting}
              loading={formState.isSubmitting}
            />
          ) : (
            <RenderElement
              element={child}
              dataItem={undefined}
              functionRegistry={functionRegistry}
              navigationRegistry={navigationRegistry}
              // logAnalytics={logAnalytics}
            />
          )}
        </Fragment>
      ))}
    </>
  );

  if (backgroundImage) {
    return (
      <ImageBackground
        source={{ uri: backgroundImage }}
        style={[
          {
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          },
          getLayoutStyles(sectionData.styles),
          getLayoutStyles(sectionData?.customStyles || {}),
          getViewStyles(sectionData.styles),
          getViewStyles(sectionData?.customStyles || {}),
        ]}
        {...section.data.customProps}
      >
        {renderChildren()}
      </ImageBackground>
    );
  }

  // If scrollable, wrap in ScrollView
  if (isScrollable) {
    return (
      <ScrollView
        horizontal={scrollOptions.scrollType === 'horizontal'}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          getLayoutStyles(sectionData.styles),
          getLayoutStyles(sectionData?.customStyles || {}),
          getViewStyles(sectionData.styles),
          getViewStyles(sectionData?.customStyles || {}),
        ]}
        {...section.data.customProps}
      >
        {renderChildren()}
      </ScrollView>
    );
  }

  // Non-scrollable section
  return (
    <Pressable
      onPress={handleClick}
      key={section.itemId}
      style={[
        ...[
          getLayoutStyles(sectionData.styles),
          getLayoutStyles(sectionData?.customStyles || {}),
        ],
        ...[
          getViewStyles(sectionData.styles),
          getViewStyles(sectionData?.customStyles || {}),
        ],
      ]}
      {...section.data.customProps}
    >
      {renderChildren()}
    </Pressable>
  );
};

interface ContentFormRendererProps {
  form: ContentItem;
  getChildren: (parentItemId: string) => ContentItem[];
  functionRegistry?: FunctionRegistry;
  navigationRegistry?: NavigationRegistry;
  logAnalytics?: LogAnalytics;
}

export const ContentFormRenderer: React.FC<ContentFormRendererProps> = ({
  form,
  getChildren,
  functionRegistry,
  navigationRegistry,
  logAnalytics: _logAnalytics,
}) => {
  const formData = form.data as FormProperty;

  // Helper function to render form content items (sections or form elements)
  const renderFormContentItem = (
    element: ContentItem,
    formValues: Record<string, any>,
    formHandlers: {
      handleChange: (field: string) => (value: any) => void;
      handleBlur: (field: string) => () => void;
      handleSubmit: () => void;
      setFieldTouched: (field: string) => void;
    },
    formState: {
      errors: Record<string, any>;
      touched: Record<string, any>;
      isSubmitting: boolean;
    }
  ) => {
    if (element.type === 'section') {
      // console.log(
      //   'rendering section',
      //   JSON.stringify(element.data.styles, null, 2)
      // );
      // Render section with form state using specialized form section renderer
      return (
        <RenderFormSection
          section={element}
          getChildren={getChildren}
          formValues={formValues}
          formHandlers={formHandlers}
          formState={formState}
          functionRegistry={functionRegistry}
          navigationRegistry={navigationRegistry}
        />
      );
    } else {
      // Render form element
      return (
        <FormRenderer
          key={element.itemId}
          element={element as any}
          value={formValues[element.name]}
          onChange={formHandlers.handleChange(element.name)}
          onBlur={() => formHandlers.setFieldTouched(element.name)}
          onSubmit={formHandlers.handleSubmit}
          error={formState.errors[element.name] as string}
          touched={formState.touched[element.name] as boolean | undefined}
          disabled={formState.isSubmitting}
          loading={formState.isSubmitting}
        />
      );
    }
  };

  // Get child elements of this form
  const formElements = getChildren(form.itemId);

  // Helper function to recursively collect all form elements (including those in sections)
  const getAllFormElements = (items: ContentItem[]): ContentItem[] => {
    const allElements: ContentItem[] = [];

    items.forEach((item) => {
      if (item.type === 'section') {
        // Get children of section and recursively process them
        const sectionChildren = getChildren(item.itemId);
        allElements.push(...getAllFormElements(sectionChildren));
      } else if (
        ['input', 'select', 'checkbox', 'radio', 'textarea'].includes(
          item.elementType as string
        )
      ) {
        // This is a form element
        allElements.push(item);
      }
    });

    return allElements;
  };

  // Get all form elements including those nested in sections
  const allFormElements = getAllFormElements(formElements);

  const onSubmit = async (values: Record<string, any>) => {
    console.log('values ======xxxxx', values);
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
          console.log('response ======xxxxx', response);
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
        } catch (error) {
          console.log('Error submitting form:', error);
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

  const elementWithValidationRules = allFormElements.filter((element) => {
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
    return allFormElements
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
  }, [allFormElements]);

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
        console.log('isSubmitting ..........', isSubmitting);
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
            {sortedElements.map((element) =>
              renderFormContentItem(
                element,
                values,
                {
                  handleChange: (field: string) => (value: any) =>
                    handleChange(field)(value),
                  handleBlur: (field: string) => () => handleBlur(field),
                  handleSubmit,
                  setFieldTouched,
                },
                {
                  errors,
                  touched,
                  isSubmitting,
                }
              )
            )}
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
            {sortedElements.map((element) =>
              renderFormContentItem(
                element,
                values,
                {
                  handleChange: (field: string) => (value: any) =>
                    handleChange(field)(value),
                  handleBlur: (field: string) => () => handleBlur(field),
                  handleSubmit,
                  setFieldTouched,
                },
                {
                  errors,
                  touched,
                  isSubmitting,
                }
              )
            )}
          </View>
        );
      }}
    </Formik>
  );
};
