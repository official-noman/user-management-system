'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Provider as DataProvider, useDispatch, useSelector } from 'react-redux';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ColorModeProvider } from './ui/components/color-mode';
import { store, type AppDispatch, type RootState } from './redux/store';
import { initPreferences } from './redux/preferences-actions';
import { ErrorPage } from './ui/components/error-page';
import { LoadingSpinner } from './ui/components/loading-spinner';
import { I18nProvider } from './utilities/i18n';
import { reportError } from './utilities/error-reporting';

const ErrorFallback = ({ error }: FallbackProps) => {
  const message = error instanceof Error ? error.message : String(error);
  reportError(error, { context: 'ErrorBoundary' });
  return <ErrorPage message={message} />;
};

const PreferencesGate = ({ children }: { children: ReactNode }) => {
  const { error } = useSelector((state: RootState) => state.preferences);
  const dispatch = useDispatch<AppDispatch>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    dispatch(initPreferences()).finally(() => { setReady(true); });
  }, [dispatch]);

  if (!ready) return <LoadingSpinner />;
  if (error) return <ErrorPage message={error} />;
  return children;
};

export const Providers = ({ children }: { children: ReactNode }) => (
  <ChakraProvider value={defaultSystem}>
    <ColorModeProvider>
      <DataProvider store={store}>
        <I18nProvider>
          <ErrorBoundary fallbackRender={ErrorFallback}>
            <PreferencesGate>{children}</PreferencesGate>
          </ErrorBoundary>
        </I18nProvider>
      </DataProvider>
    </ColorModeProvider>
  </ChakraProvider>
);
