import { Linking, Share } from 'react-native';

export const onClickHook = () => {
  const handleClick = ({
    clickAction,
    shareOption,
    functionRegistry,
  }: {
    clickAction?: {
      actionType?: string;
      actionValue?: string;
    };
    shareOption?: {
      message?: string;
      url?: string;
      title?: string;
    };
    functionRegistry?: { [functionName: string]: (...args: any[]) => void };
  }) => {
    switch (clickAction?.actionType) {
      case 'link':
        // Handle link action
        Linking.canOpenURL(clickAction?.actionValue || '').then((supported) => {
          if (supported) {
            Linking.openURL(clickAction?.actionValue || '');
          } else {
            console.log(
              "Don't know how to open URI: " + clickAction?.actionValue
            );
          }
        });
        break;
      case 'navigate':
        // Handle navigate action
        break;
      case 'share':
        // Handle share action
        Share.share({
          message: shareOption?.message || '',
          url: shareOption?.url || '',
          title: shareOption?.title || '',
        });
        break;
      case 'props':
        // Handle props action - execute function from function registry
        if (clickAction?.actionValue && functionRegistry) {
          const functionName = clickAction.actionValue;
          const functionToCall = functionRegistry[functionName];

          if (functionToCall) {
            // Get custom props for this element
            // const elementProps = section.properties?.customProps || {};
            const args = [{}, {}];

            // Call the registered function
            functionToCall(...args);
          } else {
            console.warn(
              `Function "${functionName}" not found in function registry`
            );
          }
        }
        break;
      default: {
        // Handle default action
      }
    }
  };

  return { handleClick };
};
