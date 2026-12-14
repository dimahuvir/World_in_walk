import type { PluginListenerHandle } from '@capacitor/core';
export interface Measurement { numberOfSteps: number; }
export interface PermissionStatus { activityRecognition: 'granted' | 'denied' | 'prompt' | 'prompt-with-rationale'; }
export interface StepCounterPlugin { checkPermissions(): Promise<PermissionStatus>; requestPermissions(): Promise<PermissionStatus>; openSettings(): Promise<void>; isAvailable(): Promise<{stepCounting: boolean}>; startMeasurementUpdates(): Promise<void>; stopMeasurementUpdates(): Promise<void>; getMeasurement(): Promise<Measurement>; addListener(event: 'measurement', listener: (event: Measurement) => void): Promise<PluginListenerHandle>; removeAllListeners(): Promise<void>; }
