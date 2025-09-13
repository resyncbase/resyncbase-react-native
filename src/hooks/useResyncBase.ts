import { useCallback } from 'react';
import ResyncBase from 'resyncbase';

/**
 * Hook for accessing the ResyncBase singleton instance
 * Provides a React-friendly interface to ResyncBase functionality
 */
export const useResyncBase = () => {
  // Content methods
  const getContent = useCallback(() => {
    return ResyncBase.getContent();
  }, []);

  const getContentByName = useCallback((name: string) => {
    const allContent = ResyncBase.getContent();
    return allContent.find((item: any) => item.name === name) || null;
  }, []);

  // User methods
  const setUserId = useCallback((userId: string) => {
    ResyncBase.setUserId(userId);
  }, []);

  const setClient = useCallback((client: string) => {
    ResyncBase.setClient(client);
  }, []);

  const setAttributes = useCallback((attributes: Record<string, any>) => {
    ResyncBase.setAttributes(attributes);
  }, []);

  // Experiment methods
  const getVariant = useCallback((experimentId: string, payload?: any) => {
    return ResyncBase.getVariant(experimentId, payload);
  }, []);

  // Analytics methods
  const logContentEvent = useCallback((event: any) => {
    ResyncBase.logContentEvent(event);
  }, []);

  const recordConversion = useCallback(
    (experimentId: string, metadata?: any) => {
      ResyncBase.recordConversion(experimentId, metadata);
    },
    []
  );

  // Config methods
  const getConfig = useCallback((key: string) => {
    return ResyncBase.getConfig(key);
  }, []);

  const subscribe = useCallback((callback: (config: any) => void) => {
    ResyncBase.subscribe(callback);
  }, []);

  const unsubscribe = useCallback((callback: (config: any) => void) => {
    ResyncBase.unsubscribe(callback);
  }, []);

  // Utility methods
  const isReady = useCallback(() => {
    return ResyncBase.ready;
  }, []);

  return {
    // Content
    getContent,
    getContentByName,

    // User
    setUserId,
    setClient,
    setAttributes,

    // Experiments
    getVariant,

    // Analytics
    logContentEvent,
    recordConversion,

    // Config
    getConfig,
    subscribe,
    unsubscribe,

    // Utilities
    isReady,
  };
};

export default useResyncBase;
