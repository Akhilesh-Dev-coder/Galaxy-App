import React from 'react';
import { ExpoRoot } from 'expo-router';

export default function App() {
  // @ts-ignore
  const ctx = require.context('./mobile/app');
  return <ExpoRoot context={ctx} />;
}
