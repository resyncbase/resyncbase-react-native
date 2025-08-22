import type { ContentElement } from '../types';

/**
 * Parse {{x.field}} template syntax with actual data
 * @param {string} content - The template content
 * @param {Object} dataItem - The data item to bind
 * @returns {string} Parsed content with actual data values
 */
export const parseTemplateContent = (
  content: string,
  dataItem: Record<string, any> | null
): string => {
  if (!content || !dataItem) return content || '';

  // Replace {{x.field}} with actual data values
  return content.replace(/\{\{(\w+)\.(\w+)\}\}/g, (match, _, fieldName) =>
    dataItem[fieldName] !== undefined ? String(dataItem[fieldName]) : match
  );
};

/**
 * Get element content with data binding support
 * @param {ContentElement} element - The element to get content for
 * @param {Object} dataItem - The data item for binding
 * @returns {string} The resolved content
 */
export const getElementContent = (
  element: ContentElement,
  dataItem: Record<string, any>
): string => {
  return parseTemplateContent(
    element.properties.textContent || element.properties.buttonText || '',
    dataItem
  );
};
