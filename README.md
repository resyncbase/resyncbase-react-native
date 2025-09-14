# ResyncBase React Native

A powerful React Native library for dynamic content management and rendering. ResyncBase allows you to create, manage, and display dynamic content views in your React Native applications with support for forms, lists, sections, and interactive elements.

## Features

- 🎨 **Dynamic Content Rendering** - Render content views defined in your ResyncBase dashboard
- 📱 **React Native Components** - Native components for text, buttons, images, inputs, and more
- 📋 **Form Support** - Complete form rendering with validation and submission handling
- 📊 **List Components** - Dynamic lists with static data, API integration, or database sources
- 🎯 **Interactive Elements** - Click actions, navigation, and custom function handling
- 🔧 **Customizable Styling** - Full control over component appearance and layout
- 📈 **Analytics Integration** - Built-in event tracking and analytics support
- 🚀 **TypeScript Support** - Full TypeScript definitions for better development experience

## Installation

```sh
npm install resyncbase-react-native
# or
yarn add resyncbase-react-native
```

### Peer Dependencies

This library requires React and React Native as peer dependencies:

```sh
npm install react react-native
```

## Quick Start

### 1. Initialize ResyncBase

```tsx
import ResyncBase from 'resyncbase-react-native';

// Initialize ResyncBase with your API credentials
useEffect(() => {
  ResyncBase.init({
    key: 'your-api-key',
    appId: 7,
    ttl: 60 * 60 * 1000, // 1 hour cache
    callback: async (data) => {
      console.log('ResyncBase initialized');
    },
    storage: undefined, // or AsyncStorage for persistence
  });
}, []);
```

### 2. Render Content Views

```tsx
import { ResyncBaseContentView } from 'resyncbase-react-native';

export default function App() {
  return (
    <ResyncBaseContentView
      contentViewName="HomeWelcomeCard"
      onError={(error) => {
        console.error('Content view error:', error);
      }}
      onLoad={(data) => {
        console.log('Content loaded:', data);
      }}
    />
  );
}
```

## API Reference

### ResyncBaseContentView

The main component for rendering dynamic content views.

#### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `contentViewName` | `string` | ✅ | Name of the content view to render |
| `onError` | `(error) => void` | ❌ | Callback when an error occurs |
| `onLoad` | `(data) => void` | ❌ | Callback when content is loaded |
| `style` | `StyleProp<ViewStyle>` | ❌ | Custom styles for the container |
| `loadingComponent` | `React.ReactNode` | ❌ | Custom loading component |
| `errorComponent` | `React.ReactNode` | ❌ | Custom error component |
| `emptyComponent` | `React.ReactNode` | ❌ | Custom empty state component |
| `functionRegistry` | `FunctionRegistry` | ❌ | Custom functions for element interactions |
| `navigationRegistry` | `NavigationRegistry` | ❌ | Navigation functions for click actions |
| `logAnalytics` | `LogAnalytics` | ❌ | Analytics logging function |

### Advanced Usage

#### Custom Function Registry

```tsx
const functionRegistry = {
  handleButtonClick: (data) => {
    console.log('Button clicked with data:', data);
  },
  handleFormSubmit: (formData) => {
    console.log('Form submitted:', formData);
  },
};

<ResyncBaseContentView
  contentViewName="MyContentView"
  functionRegistry={functionRegistry}
/>
```

#### Navigation Integration

```tsx
import { useNavigation } from '@react-navigation/native';

const navigation = useNavigation();

const navigationRegistry = {
  navigate: (routeName, params) => navigation.navigate(routeName, params),
  push: (routeName, params) => navigation.push(routeName, params),
  goBack: () => navigation.goBack(),
};

<ResyncBaseContentView
  contentViewName="MyContentView"
  navigationRegistry={navigationRegistry}
/>
```

#### Analytics Integration

```tsx
const logAnalytics = (logId, event) => {
  // Send to your analytics service
  analytics.track(event.type, {
    logId,
    ...event,
  });
};

<ResyncBaseContentView
  contentViewName="MyContentView"
  logAnalytics={logAnalytics}
/>
```

### useResyncBase Hook

Access ResyncBase functionality in your components:

```tsx
import { useResyncBase } from 'resyncbase-react-native';

function MyComponent() {
  const { getContent, refreshContent } = useResyncBase();
  
  const handleRefresh = () => {
    refreshContent();
  };
  
  return (
    // Your component JSX
  );
}
```

## Content Types

### Sections
Container components that can hold other elements with flexible layouts.

### Lists
Dynamic lists that can display data from:
- Static data arrays
- API endpoints
- Database queries

### Forms
Complete form rendering with:
- Input validation
- Custom styling
- Submission handling
- Success/error actions

### Elements
Individual UI components:
- Text
- Buttons
- Images
- Inputs (text, email, numeric, etc.)
- Select dropdowns
- Checkboxes
- Radio buttons
- Textareas

## Styling

All components support extensive styling options through the ResyncBase dashboard or programmatically:

```tsx
// Example of styled content
const customStyle = {
  container: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
  },
  text: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
};
```

## TypeScript Support

The library includes comprehensive TypeScript definitions:

```tsx
import type {
  ContentView,
  ContentItem,
  FunctionRegistry,
  NavigationRegistry,
  LogAnalytics,
} from 'resyncbase-react-native';
```

## Examples

Check out the [example app](./example) for complete usage examples.

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT

---

Made with [create-react-native-library](https://github.com/callstack/react-native-builder-bob)
