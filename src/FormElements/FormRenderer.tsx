import React from 'react';
import { type ContentItem } from '../types';
import { FormInput } from './FormInput';
import { FormSelect } from './FormSelect';
import { FormCheckbox } from './FormCheckbox';
import { FormRadio } from './FormRadio';
import { FormTextarea } from './FormTextarea';
interface FormRendererProps {
  element: ContentItem;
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
        />
      );
    default:
      console.warn(`Unsupported form element type: ${type}`);
      return null;
  }
};
