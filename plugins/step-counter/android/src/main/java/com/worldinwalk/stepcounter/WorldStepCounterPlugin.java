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
  private Sensor sensor;          // TYPE_STEP_COUNTER: точный, но приходит с задержкой
  private Sensor detector;        // TYPE_STEP_DETECTOR: каждый шаг сразу
  private boolean listening = false;
  private long pending = 0;       // шаги, уже засчитанные детектором, но ещё не подтверждённые счётчиком
  private SharedPreferences prefs;
  private static final String PREFS = "world_in_walk_steps";
  private static final String TOTAL = "sensor_total";
  private static final String DAY = "day_steps";
  private static final String DAY_KEY = "day_key";

  @Override public void load() {
    sensorManager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
    if (sensorManager != null) {
      sensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
      detector = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR);
    }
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
    return getContext().checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED ? "granted" : "denied";
  }

  @PluginMethod public void isAvailable(PluginCall call) { JSObject result = new JSObject(); result.put("stepCounting", sensor != null || detector != null); call.resolve(result); }

  @PluginMethod public void openSettings(PluginCall call) {
    Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
    intent.setData(Uri.parse("package:" + getContext().getPackageName()));
    getContext().startActivity(intent);
    call.resolve();
  }

  @PluginMethod public void startMeasurementUpdates(PluginCall call) {
    if (sensor == null && detector == null) { call.reject("STEP_SENSOR_NOT_AVAILABLE"); return; }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && !"granted".equals(permissionState())) { call.reject("ACTIVITY_RECOGNITION_PERMISSION_REQUIRED"); return; }
    if (!listening) {
      boolean ok = false;
      // maxReportLatency = 0 — без пакетной задержки, события приходят сразу
      if (sensor != null) ok = sensorManager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_GAME, 0) || ok;
      if (detector != null) ok = sensorManager.registerListener(this, detector, SensorManager.SENSOR_DELAY_GAME, 0) || ok;
      listening = ok;
    }
    if (listening) call.resolve(); else call.reject("STEP_SENSOR_START_FAILED");
  }

  @PluginMethod public void stopMeasurementUpdates(PluginCall call) { if (sensorManager != null) sensorManager.unregisterListener(this); listening = false; call.resolve(); }

  @PluginMethod public void getMeasurement(PluginCall call) { resetIfNewDay(); JSObject result = new JSObject(); result.put("numberOfSteps", prefs.getLong(DAY, 0)); call.resolve(result); }

  @Override public void onSensorChanged(SensorEvent event) {
    if (prefs == null) return;
    resetIfNewDay();
    int type = event.sensor.getType();
    long daySteps = prefs.getLong(DAY, 0);

    if (type == Sensor.TYPE_STEP_DETECTOR) {
      // каждый шаг сразу, без ожидания счётчика
      daySteps += 1;
      pending = Math.min(pending + 1, 30);
      prefs.edit().putLong(DAY, daySteps).apply();
      JSObject fast = new JSObject(); fast.put("numberOfSteps", daySteps); notifyListeners("measurement", fast);
      return;
    }

    if (type != Sensor.TYPE_STEP_COUNTER) return;
    long total = (long) event.values[0];
    long previous = prefs.getLong(TOTAL, -1);
    if (previous >= 0 && total >= previous) {
      long delta = total - previous;
      long extra = delta - pending;          // то, что детектор ещё не успел засчитать
      if (extra < 0) extra = 0;
      pending = Math.max(0, pending - delta);
      daySteps += extra;
    } else {
      pending = 0;
    }
    prefs.edit().putLong(TOTAL, total).putLong(DAY, daySteps).apply();
    JSObject result = new JSObject(); result.put("numberOfSteps", daySteps); notifyListeners("measurement", result);
  }
  @Override public void onAccuracyChanged(Sensor sensor, int accuracy) {}
  @Override protected void handleOnDestroy() { if (sensorManager != null) sensorManager.unregisterListener(this); listening = false; super.handleOnDestroy(); }
  private void resetIfNewDay() { String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); if (!today.equals(prefs.getString(DAY_KEY, ""))) { prefs.edit().putString(DAY_KEY, today).putLong(DAY, 0).apply(); pending = 0; } }
}
