import React, { useEffect } from 'react';
import { type ContentItem } from '../types';
import { FormInput } from './FormInput';
import { FormSelect } from './FormSelect';
import { FormCheckbox } from './FormCheckbox';
import { FormRadio } from './FormRadio';
import { FormTextarea } from './FormTextarea';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import {
  getLayoutStyles,
  getTextStyles,
  getViewStyles,
} from '../utils/styleKeys';
import type { ContentViewItem } from '../store/contentModel';
import ResyncBase from 'resyncbase-react-native';

interface FormRendererProps {
  element: ContentItem;
  contentItem: ContentViewItem;
  value: any;
  onChange: (value: any) => void;
  onBlur?: () => void;
  onSubmit?: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

export const FormRenderer: React.FC<FormRendererProps> = ({
  element,
  contentItem,
  value,
  onChange,
  onBlur,
  onSubmit,
  error,
  touched,
  disabled,
  loading,
}) => {
  const type = element.elementType;

  useEffect(() => {
    if (element?.events && contentItem?.content?.id) {
      if (element.events?.action === 'view') {
        ResyncBase.logContentEvent({
          contentViewId: contentItem?.content?.id,
          itemId: element?.itemId,
          logId: element.events?.logId || '',
          action: 'view',
          type: element.events?.type || 'IMPRESSION',
        });
        if (contentItem?.logAnalytics) {
          contentItem.logAnalytics(element.events?.logId || '', {
            itemId: element?.itemId,
            ...element.events,
          });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  switch (type) {
    case 'input':
      return (
        <FormInput
          element={element}
          value={value || ''}
          onChange={onChange}
          onBlur={onBlur}
          error={error}
          touched={touched}
          disabled={disabled}
          contentItem={contentItem}
        />
      );

    case 'select':
      return (
        <FormSelect
          element={element}
          value={value || ''}
          onChange={onChange}
          onBlur={onBlur}
          error={error}
          touched={touched}
          disabled={disabled}
          contentItem={contentItem}
        />
      );

    case 'checkbox':
      return (
        <FormCheckbox
          element={element}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          error={error}
          touched={touched}
          disabled={disabled}
          contentItem={contentItem}
        />
      );

    case 'radio':
      return (
        <FormRadio
          element={element}
          value={value || ''}
          onChange={onChange}
          onBlur={onBlur}
          error={error}
          touched={touched}
          disabled={disabled}
          contentItem={contentItem}
        />
      );

    case 'textarea':
      return (
        <FormTextarea
          element={element}
          value={value || ''}
          onChange={onChange}
          onBlur={onBlur}
          error={error}
          touched={touched}
          disabled={disabled}
          contentItem={contentItem}
        />
      );
    case 'submit':
      const submit = () => {
        if (element.events?.action === 'click' && contentItem?.content?.id) {
          ResyncBase.logContentEvent({
            contentViewId: contentItem?.content?.id,
            itemId: element?.itemId,
            logId: element.events?.logId || '',
            action: 'click',
            type: element.events?.type || 'CONVERSION',
          });
          if (contentItem?.logAnalytics) {
            contentItem.logAnalytics(element.events?.logId || '', {
              itemId: element?.itemId,
              ...element.events,
              metadata: value,
            });
          }
        }
        onSubmit?.();
      };
      return (
        <TouchableOpacity
          key={element.itemId}
          style={[
            getLayoutStyles(element?.data?.styles),
            getLayoutStyles(element.data?.customStyles || {}),
            getViewStyles(element?.data?.styles),
            getViewStyles(element.data?.customStyles || {}),
          ]}
          onPress={submit}
          disabled={disabled}
          {...element?.data?.customProps}
        >
          {loading ? (
            <ActivityIndicator size="small" />
          ) : (
            <Text
              style={[
                getTextStyles(element?.data?.styles),
                getTextStyles(element.data?.customStyles || {}),
                { width: '100%' },
              ]}
              {...element?.data?.customProps}
            >
              {/* @ts-ignore */}
              {element?.data?.properties?.textContent}
            </Text>
          )}
        </TouchableOpacity>
      );
    default:
      console.warn(`Unsupported form element type: ${type}`);
      return null;
  }
};
