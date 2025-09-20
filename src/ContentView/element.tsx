import { Text, TouchableOpacity, Image } from 'react-native';
import type { ContentItem, ElementProperty } from '../types';
import { getElementContent, getElementImageUrl } from '../utils';
import { onClick } from '../utils/onClick';
import { FormRenderer } from '../FormElements';
import {
  getImageWidthAndHeight,
  getLayoutStyles,
  getTextStyles,
  getViewStyles,
} from '../utils/styleKeys';
import type { ContentViewItem } from '../store/contentModel';
import ResyncBase from 'resyncbase-react-native';
import { useEffect } from 'react';

export const RenderElement = ({
  element,
  dataItem,
  contentItem,
}: {
  element: ContentItem;
  dataItem?: Record<string, any>;
  contentItem?: ContentViewItem;
}) => {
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

  if (!element || !contentItem) return null;
  if (!element.isVisible) return null;

  const elementData = element.data as ElementProperty;
  const elementContent = getElementContent(element, dataItem || {});

  const handleClick = () => {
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
          metadata: dataItem,
        });
      }
    }
    onClick({
      clickAction: elementData?.clickAction || null,
      functionRegistry: contentItem?.functionRegistry,
      navigationRegistry: contentItem?.navigationRegistry,
      dataItem: dataItem,
    });
  };

  switch (element.elementType) {
    case 'text':
      return (
        <Text
          style={[
            getTextStyles(elementData.styles),
            getTextStyles(elementData?.customStyles || {}),
            getViewStyles(elementData.styles),
            getViewStyles(elementData?.customStyles || {}),
          ]}
          {...elementData.customProps}
        >
          {elementContent}
        </Text>
      );

    case 'button':
      return (
        <TouchableOpacity
          key={element.itemId}
          style={[
            ...[
              getLayoutStyles(elementData.styles),
              getLayoutStyles(elementData?.customStyles || {}),
            ],
            ...[
              getViewStyles(elementData.styles),
              getViewStyles(elementData?.customStyles || {}),
            ],
          ]}
          onPress={handleClick}
          {...elementData.customProps}
        >
          <Text
            style={[
              // eslint-disable-next-line react-native/no-inline-styles
              { width: '100%', textAlign: 'center' },
              getTextStyles(elementData.styles),
              getTextStyles(elementData?.customStyles || {}),
            ]}
            {...elementData.customProps}
          >
            {elementContent}
          </Text>
        </TouchableOpacity>
      );

    case 'image':
      const imageUrl = getElementImageUrl(element, dataItem || {});

      if (elementData.clickAction) {
        return (
          <TouchableOpacity key={element.itemId} onPress={handleClick}>
            <Image
              source={{ uri: imageUrl }}
              style={[
                getLayoutStyles(elementData.styles),
                getLayoutStyles(elementData?.customStyles || {}),
                getViewStyles(elementData.styles),
                getViewStyles(elementData?.customStyles || {}),
                getImageWidthAndHeight(
                  elementData.styles,
                  elementData?.customStyles || {}
                ),
              ]}
              {...elementData.customProps}
            />
          </TouchableOpacity>
        );
      }
      return (
        <Image
          source={{ uri: imageUrl }}
          style={[
            getLayoutStyles(elementData.styles),
            getLayoutStyles(elementData?.customStyles || {}),
            getViewStyles(elementData.styles),
            getViewStyles(elementData?.customStyles || {}),
          ]}
          {...elementData.customProps}
        />
      );

    // Form elements
    case 'input':
    case 'select':
    case 'checkbox':
    case 'radio':
    case 'textarea':
    case 'submit':
      return (
        <FormRenderer
          element={element as any} // Cast to ContentElement for FormRenderer compatibility
          value=""
          onChange={() => {}}
          onSubmit={() => {}}
          contentItem={contentItem}
        />
      );

    default:
      console.warn(`Unknown element type: ${element.elementType}`);
      return null;
  }
};
