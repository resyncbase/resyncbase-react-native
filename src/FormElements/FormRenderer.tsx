import React from 'react';
import type { ContentElement } from '../types';
import { ElementType } from '../types';
import { FormInput } from './FormInput';
import { FormSelect } from './FormSelect';
import { FormCheckbox } from './FormCheckbox';
import { FormRadio } from './FormRadio';
import { FormTextarea } from './FormTextarea';
import { FormSubmit } from './FormSubmit';

interface FormRendererProps {
  element: ContentElement;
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
  const type = element.type;

  switch (type) {
    case ElementType.INPUT:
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

    case ElementType.SELECT:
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

    case ElementType.CHECKBOX:
      return (
        <FormCheckbox
          element={element}
          value={value || false}
          onChange={onChange}
          onBlur={onBlur}
          error={error}
          touched={touched}
          disabled={disabled}
        />
      );

    case ElementType.RADIO:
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

    case ElementType.TEXTAREA:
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

    case ElementType.FORM_SUBMIT:
      return (
        <FormSubmit
          element={element}
          onSubmit={onSubmit || (() => {})}
          disabled={disabled}
          loading={loading}
        />
      );

    default:
      console.warn(`Unsupported form element type: ${type}`);
      return null;
  }
};
