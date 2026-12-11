import React from 'react';
import { Redirect } from 'expo-router';
import { ScreenContainer, LoadingState } from '@/components';
import { useAppStore } from '@/store/useAppStore';

export default function IndexGate() {
  const hydrated = useAppStore((s) => s.hydrated);
  const onboardingCompleted = useAppStore((s) => s.onboardingCompleted);
  const acceptedRequired = useAppStore((s) => s.consent.acceptedRequired);

  if (!hydrated) {
    return (
      <ScreenContainer scroll={false}>
        <LoadingState message="Starting SAARTHI..." />
      </ScreenContainer>
    );
  }

  if (!onboardingCompleted) {
    return <Redirect href="/onboarding" />;
  }

  if (!acceptedRequired) {
    return <Redirect href="/consent" />;
  }

  return <Redirect href="/(tabs)" />;
}
