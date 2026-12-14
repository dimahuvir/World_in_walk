package com.worldinwalk.stepcounter;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(name = "WorldStepCounter", permissions = {
  @Permission(strings = { Manifest.permission.ACTIVITY_RECOGNITION }, alias = "activityRecognition")
})
public class WorldStepCounterPlugin extends Plugin implements SensorEventListener {
  private SensorManager sensorManager;
  private Sensor sensor;
  private boolean listening = false;
  private SharedPreferences prefs;
  private static final String PREFS = "world_in_walk_steps";
  private static final String TOTAL = "sensor_total";
  private static final String DAY = "day_steps";
  private static final String DAY_KEY = "day_key";

  @Override public void load() {
    sensorManager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
    if (sensorManager != null) sensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
    prefs = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    resetIfNewDay();
  }

  @PluginMethod public void checkPermissions(PluginCall call) {
    JSObject result = new JSObject();
    result.put("activityRecognition", permissionState());
    call.resolve(result);
  }

  @PluginMethod public void requestPermissions(PluginCall call) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) { resolvePermission(call); return; }
    if (getPermissionState(Manifest.permission.ACTIVITY_RECOGNITION) != PermissionState.GRANTED) {
      requestPermissionForAlias("activityRecognition", call, "permissionCallback");
    } else resolvePermission(call);
  }

  @PermissionCallback private void permissionCallback(PluginCall call) { resolvePermission(call); }
  private void resolvePermission(PluginCall call) { JSObject result = new JSObject(); result.put("activityRecognition", permissionState()); call.resolve(result); }
  private String permissionState() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return "granted";
    PermissionState state = getPermissionState(Manifest.permission.ACTIVITY_RECOGNITION);
    return state == PermissionState.GRANTED ? "granted" : state == PermissionState.DENIED ? "denied" : "prompt";
  }

  @PluginMethod public void isAvailable(PluginCall call) { JSObject result = new JSObject(); result.put("stepCounting", sensor != null); call.resolve(result); }

  @PluginMethod public void openSettings(PluginCall call) {
    Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
    intent.setData(Uri.parse("package:" + getContext().getPackageName()));
    getContext().startActivity(intent);
    call.resolve();
  }

  @PluginMethod public void startMeasurementUpdates(PluginCall call) {
    if (sensor == null) { call.reject("STEP_SENSOR_NOT_AVAILABLE"); return; }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && !"granted".equals(permissionState())) { call.reject("ACTIVITY_RECOGNITION_PERMISSION_REQUIRED"); return; }
    if (!listening) { listening = sensorManager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_UI); }
    if (listening) call.resolve(); else call.reject("STEP_SENSOR_START_FAILED");
  }

  @PluginMethod public void stopMeasurementUpdates(PluginCall call) { if (sensorManager != null) sensorManager.unregisterListener(this); listening = false; call.resolve(); }

  @PluginMethod public void getMeasurement(PluginCall call) { resetIfNewDay(); JSObject result = new JSObject(); result.put("numberOfSteps", prefs.getLong(DAY, 0)); call.resolve(result); }

  @Override public void onSensorChanged(SensorEvent event) {
    if (event.sensor.getType() != Sensor.TYPE_STEP_COUNTER || prefs == null) return;
    resetIfNewDay();
    long total = (long) event.values[0];
    long previous = prefs.getLong(TOTAL, -1);
    long daySteps = prefs.getLong(DAY, 0);
    if (previous >= 0 && total >= previous) daySteps += total - previous;
    prefs.edit().putLong(TOTAL, total).putLong(DAY, daySteps).apply();
    JSObject result = new JSObject(); result.put("numberOfSteps", daySteps); notifyListeners("measurement", result);
  }
  @Override public void onAccuracyChanged(Sensor sensor, int accuracy) {}
  @Override protected void handleOnDestroy() { if (sensorManager != null) sensorManager.unregisterListener(this); listening = false; super.handleOnDestroy(); }
  private void resetIfNewDay() { String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); if (!today.equals(prefs.getString(DAY_KEY, ""))) prefs.edit().putString(DAY_KEY, today).putLong(DAY, 0).apply(); }
}
