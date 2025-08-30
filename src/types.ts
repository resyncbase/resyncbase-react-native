export enum ContentViewStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export enum ElementType {
  TEXT = 'text',
  BUTTON = 'button',
  ICON = 'icon',
  IMAGE = 'image',
  // Form elements
  INPUT = 'input',
  SELECT = 'select',
  CHECKBOX = 'checkbox',
  RADIO = 'radio',
  TEXTAREA = 'textarea',
  FORM_SUBMIT = 'form_submit',
}

export enum ElementPosition {
  TOP_LEFT = 'top-left',
  TOP_CENTER = 'top-center',
  TOP_RIGHT = 'top-right',
  CENTER_LEFT = 'center-left',
  CENTER = 'center',
  CENTER_RIGHT = 'center-right',
  BOTTOM_LEFT = 'bottom-left',
  BOTTOM_CENTER = 'bottom-center',
  BOTTOM_RIGHT = 'bottom-right',
}

export interface ContentElementStyles {
  fontSize?: number;
  fontStyle?: string;
  fontFamily?: string;
  fontWeight?: string;
  textDecorationLine?: string;
  textDecorationColor?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  color?: string;
  textTransform?: string;
  backgroundColor?: string;
  padding?: number;
  margin?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  width?: number | string;
  height?: number | string;
  position?: ElementPosition;
  boxShadow?: string;
  boxShadowColor?: string;
  boxShadowOffset?: string;
  boxShadowOpacity?: number;
  boxShadowRadius?: number;

  flex?: number;
  flexGrow?: number;
  flexShrink?: number;
  flexBasis?: number;
  flexDirection?: string;
  flexWrap?: string;
  opacity?: number;
  objectFit?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';

  customStyles?: Record<string, any>;
}

export interface ContentElementProperties {
  // Icon properties
  iconLibrary?: string; // e.g., "MaterialIcons", "FontAwesome"
  iconName?: string; // e.g., "home", "user"
  iconSize?: number; // Icon size in pixels
  iconColor?: string; // Icon color
  customSvg?: string; // Raw SVG string for custom icons

  // Button properties
  buttonText?: string;
  clickAction?: string;

  // Text properties
  textContent?: string;

  // Image properties
  imageUrl?: string; // Image URL/link
  imageAltText?: string; // Alt text for accessibility
  imageWidth?: number; // Image width in pixels
  imageHeight?: number; // Image height in pixels

  // Form element properties
  inputMode?:
    | 'none'
    | 'text'
    | 'email'
    | 'numeric'
    | 'decimal'
    | 'tel'
    | 'url'
    | 'search';
  placeholder?: string;
  label?: string;
  required?: boolean;
  secureTextEntry?: boolean;
  defaultValue?: string | number | boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number;
  pattern?: string;
  options?: Array<{ value: string; label: string; disabled?: boolean }>;
  rows?: number;
  cols?: number;
  validationRules?: Record<string, any>;
  labelStyle?: Record<string, any>;

  // General properties
  customProps?: Record<string, any>;
}

export interface ContainerStyles {
  layout: 'row' | 'column' | 'grid';
  alignment:
    | 'flex-start'
    | 'center'
    | 'flex-end'
    | 'space-between'
    | 'space-around';
  justifyContent?:
    | 'flex-start'
    | 'center'
    | 'flex-end'
    | 'space-between'
    | 'space-around'
    | 'space-evenly';
  gap: number;
  padding: number;
  borderRadius: number;
  backgroundColor: string;
  flexWrap: 'nowrap' | 'wrap' | 'wrap-reverse';
  maxWidth?: number;
  width?: number | string;
}

export interface ContentSection {
  id: number;
  name: string;
  containerStyles: ContainerStyles;
  customStyles?: Record<string, any>;
  elements: ContentElement[];
  order: number;
  contentViewId?: number;
  createdAt: Date;
  updatedAt: Date;
  clickAction?: {
    actionType?: 'link' | 'navigation' | 'share' | 'props';
    actionValue?: string;
    navigation?: {
      routeName?: string;
      params?: Record<string, any>;
      type?: 'push' | 'navigate' | 'goBack';
    };
    shareOption?: {
      message?: string;
      url?: string;
      title?: string;
    };
  } | null;
}

export interface ContentListItem {
  id: number;
  name?: string;
  description?: string;
  order: number;
  data?: Record<string, any>;
  contentListId: number;
  elements: ContentElement[];
  containerStyles: ContainerStyles;
  clickAction?: {
    actionType?: 'link' | 'navigation' | 'share' | 'props';
    actionValue?: string;
    navigation?: {
      routeName?: string;
      params?: Record<string, any>;
      type?: 'push' | 'navigate' | 'goBack';
    };
    shareOption?: {
      message?: string;
      url?: string;
      title?: string;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentElement {
  id: string;
  type: ElementType;
  name: string;
  content: string;
  styles: Record<string, any>;
  customStyles?: Record<string, any>;
  clickAction?: {
    actionType?: 'link' | 'navigation' | 'share' | 'props';
    actionValue?: string;
    navigation?: {
      routeName?: string;
      params?: Record<string, any>;
      type?: 'push' | 'navigate' | 'goBack';
    };
    shareOption?: {
      message?: string;
      url?: string;
      title?: string;
    };
  };
  properties: ContentElementProperties;
  order: number;
  isVisible: boolean;
  contentSectionId?: number;
  contentListItemId?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentView {
  id: string;
  name: string;
  isFullPage: boolean;
  description?: string;
  status: ContentViewStatus;
  metadata?: Record<string, any>;
  version?: string;
  appId: number;
  createdBy: User;
  createdAt: Date;
  updatedAt: Date;
  sections: ContentSection[];
  lists: ContentList[];
  forms: ContentForm[];
  contributors?: User[];
}

export enum ListDataSource {
  STATIC = 'static',
  API = 'api',
  DATABASE = 'database',
}

export interface ContentList {
  containerStyles?: Record<string, any>;
  customStyles?: Record<string, any>;
  itemStyles?: Record<string, any>;
  id?: number;
  name: string;
  description?: string;
  dataSource: ListDataSource;
  data?: Array<Record<string, any>>;
  apiEndpoint?: string;
  maxItems?: number;
  pagination: boolean;
  items: ContentListItem[];
  order: number;
  contentViewId?: number;
  createdAt: Date;
  updatedAt: Date;
  clickAction?: {
    actionType?: 'link' | 'navigation' | 'share' | 'props';
    actionValue?: string;
    navigation?: {
      routeName?: string;
      params?: Record<string, any>;
      type?: 'push' | 'navigate' | 'goBack';
    };
    shareOption?: {
      message?: string;
      url?: string;
      title?: string;
    };
  };
}

export interface ContentForm {
  id: number;
  name: string;
  description?: string;
  submissionType: FormSubmissionType;
  submitUrl?: string;
  submissionSettings?: {
    // Webhook settings
    webhookHeaders?: Record<string, string>;
    webhookMethod?: 'GET' | 'POST' | 'PUT' | 'PATCH';
    webhookTimeout?: number;

    // Function settings
    functionName?: string;
  };
  submittedSuccessAction?: {
    type?: 'alert' | 'in_app_navigate' | 'out_app_navigate';
    alertTitle?: string;
    alertMessage?: string;
    inAppNavigate?: {
      routeName?: string;
      params?: Record<string, any>;
      type?: 'push' | 'navigate' | 'goBack';
    };
    outAppNavigate?: {
      url?: string;
    };
  };
  submittedErrorAction?: {
    type?: 'alert' | 'in_app_navigate' | 'out_app_navigate';
    alertTitle?: string;
    alertMessage?: string;
    inAppNavigate?: {
      routeName?: string;
      params?: Record<string, any>;
      type?: 'push' | 'navigate' | 'goBack';
    };
    outAppNavigate?: {
      url?: string;
    };
  };
  status: FormStatus;
  isActive: boolean;
  requiresCaptcha: boolean;
  maxSubmissions: number;
  currentSubmissions: number;
  containerStyles: ContainerStyles;
  customStyles?: Record<string, any>;
  elements: Partial<ContentElement>[];
  order: number;
  contentViewId?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateContentListDto {
  id?: number;
  name: string;
  description?: string;
  dataSource?: ListDataSource;
  data?: Array<Record<string, any>>;
  apiEndpoint?: string;
  maxItems?: number;
  pagination?: boolean;
  items: CreateContentListItemDto[];
  order: number;
}

export interface CreateContentListItemDto {
  id?: number;
  name?: string;
  description?: string;
  order?: number;
  data?: Record<string, any>;
  elements: CreateContentElementDto[];
  containerStyles: ContainerStyles;
}

export interface CreateContentViewDto {
  id?: number;
  name: string;
  description?: string;
  status?: ContentViewStatus;
  metadata?: Record<string, any>;
  version?: string;
  appId: number;
  contributorIds?: number[];
  sections: CreateContentSectionDto[];
  lists?: CreateContentListDto[];
  forms?: CreateContentFormDto[];
}

export interface CreateContentSectionDto {
  id?: number;
  name: string;
  containerStyles: ContainerStyles;
  elements: CreateContentElementDto[];
  order: number;
}

export interface CreateContentElementDto {
  id?: number;
  name: string;
  type: ElementType;
  content?: string;
  styles?: ContentElementStyles;
  customStyles?: ContentElementStyles;
  properties?: ContentElementProperties;
  order?: number;
  isVisible?: boolean;
}

export interface CreateContentFormDto {
  id?: number;
  name: string;
  description?: string;
  submissionType?: FormSubmissionType;
  submitUrl?: string;
  successRedirect?: string;
  errorRedirect?: string;
  submissionSettings?: {
    webhookHeaders?: Record<string, string>;
    webhookMethod?: 'GET' | 'POST' | 'PUT' | 'PATCH';
    webhookTimeout?: number;
    emailTo?: string[];
    emailSubject?: string;
    emailTemplate?: string;
    tableName?: string;
    databaseConnection?: string;
    functionId?: string;
    functionVersion?: number;
  };
  status?: FormStatus;
  isActive?: boolean;
  requiresCaptcha?: boolean;
  maxSubmissions?: number;
  containerStyles?: ContainerStyles;
  customStyles?: Record<string, any>;
  elements?: CreateContentElementDto[];
  order?: number;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  orgName?: string;
}

export interface UpdateContentViewDto extends Partial<CreateContentViewDto> {}

// React Native specific types for the SDK
export interface ReactNativeElementStyles {
  fontSize?: number;
  fontWeight?:
    | 'normal'
    | 'bold'
    | '100'
    | '200'
    | '300'
    | '400'
    | '500'
    | '600'
    | '700'
    | '800'
    | '900';
  color?: string;
  backgroundColor?: string;
  padding?: number;
  margin?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  width?: number | string;
  height?: number | string;
  position?: ElementPosition;
  textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify';
  customStyles?: Record<string, any>;
}

export interface ReactNativeContentElement {
  id: string;
  type: ElementType;
  name: string;
  content: string;
  styles: ReactNativeElementStyles;
  properties: ContentElementProperties;
  order: number;
  isVisible: boolean;
}

export interface ReactNativeContentView {
  id: string;
  name: string;
  description?: string;
  status: ContentViewStatus;
  metadata?: Record<string, any>;
  version?: string;
  sections: ReactNativeContentSection[];
  forms: ReactNativeContentForm[];
}

export interface ReactNativeContentSection {
  id: string;
  name: string;
  containerStyles: ContainerStyles;
  elements: ReactNativeContentElement[];
  order: number;
}

export interface ReactNativeContentForm {
  id: string;
  name: string;
  description?: string;
  status: FormStatus;
  submissionType: FormSubmissionType;
  submitUrl?: string;
  elements: ReactNativeContentElement[];
  order: number;
}

// Helper function to create default container styles
export const createDefaultContainerStyles = (): ContainerStyles => ({
  layout: 'column',
  alignment: 'center',
  gap: 1,
  padding: 16,
  borderRadius: 0,
  backgroundColor: '#ffffff',
  flexWrap: 'nowrap',
  maxWidth: undefined,
  width: '100%',
});

// Helper function to create a new section
export const createNewSection = (
  name: string,
  order: number
): Omit<
  ContentSection,
  'id' | 'contentViewId' | 'createdAt' | 'updatedAt'
> => ({
  name,
  containerStyles: createDefaultContainerStyles(),
  elements: [],
  order,
});

export type FunctionRegistry = {
  [functionName: string]: (...args: any[]) => void;
};
export type NavigationRegistry = {
  navigate: (routeName: string, params?: any) => void;
  push: (routeName: string, params?: any) => void;
  goBack: () => void;
};

export enum FormSubmissionType {
  WEBHOOK = 'webhook',
  FUNCTION = 'function',
}

export enum FormStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  MAINTENANCE = 'maintenance',
}
