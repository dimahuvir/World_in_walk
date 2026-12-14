import { WebPlugin } from '@capacitor/core';
export class WorldStepCounterWeb extends WebPlugin {
  async checkPermissions() { return { activityRecognition: 'granted' }; }
  async requestPermissions() { return { activityRecognition: 'granted' }; }
  async isAvailable() { return { stepCounting: false }; }
  async startMeasurementUpdates() { throw this.unimplemented('Step sensor is available only in the Android app.'); }
  async stopMeasurementUpdates() {}
  async getMeasurement() { return { numberOfSteps: 0 }; }
  async removeAllListeners() { super.removeAllListeners(); }
}
