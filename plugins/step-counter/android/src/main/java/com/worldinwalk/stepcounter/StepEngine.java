package com.worldinwalk.stepcounter;

import android.Manifest;
import android.content.Context;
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
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Единственное место, где читаются датчики шагов. Им пользуются и фоновая служба,
 * и плагин для приложения, поэтому шаги никогда не считаются дважды.
 */
final class StepEngine implements SensorEventListener {
  interface Listener { void onSteps(long daySteps); }

  static final String PREFS = "world_in_walk_steps";
  private static final String TOTAL = "sensor_total";
  private static final String DAY = "day_steps";
  private static final String DAY_KEY = "day_key";
  private static final String ENABLED = "tracking_enabled";

  private static StepEngine instance;

  static synchronized StepEngine get(Context context) {
    if (instance == null) instance = new StepEngine(context.getApplicationContext());
    return instance;
  }

  private final Context app;
  private final SensorManager sensorManager;
  private final Sensor counter;   // точный, но с задержкой
  private final Sensor detector;  // каждый шаг сразу
  private final SharedPreferences prefs;
  private final CopyOnWriteArrayList<Listener> listeners = new CopyOnWriteArrayList<>();
  private boolean running = false;
  private long pending = 0;

  private StepEngine(Context context) {
    app = context;
    sensorManager = (SensorManager) app.getSystemService(Context.SENSOR_SERVICE);
    counter = sensorManager != null ? sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) : null;
    detector = sensorManager != null ? sensorManager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR) : null;
    prefs = app.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    resetIfNewDay();
  }

  boolean isAvailable() { return counter != null || detector != null; }
  boolean isEnabled() { return prefs.getBoolean(ENABLED, false); }

  boolean hasPermission() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return true;
    return app.checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED;
  }

  void addListener(Listener listener) { if (!listeners.contains(listener)) listeners.add(listener); }
  void removeListener(Listener listener) { listeners.remove(listener); }

  synchronized boolean start() {
    if (running) return true;
    if (!isAvailable() || !hasPermission() || sensorManager == null) return false;
    boolean ok = false;
    // maxReportLatency = 0: события приходят сразу, без пакетной задержки
    if (counter != null) ok = sensorManager.registerListener(this, counter, SensorManager.SENSOR_DELAY_GAME, 0) || ok;
    if (detector != null) ok = sensorManager.registerListener(this, detector, SensorManager.SENSOR_DELAY_GAME, 0) || ok;
    running = ok;
    if (ok) prefs.edit().putBoolean(ENABLED, true).apply();
    return ok;
  }

  synchronized void stop() {
    if (sensorManager != null) sensorManager.unregisterListener(this);
    running = false;
    prefs.edit().putBoolean(ENABLED, false).apply();
  }

  synchronized long daySteps() {
    resetIfNewDay();
    return prefs.getLong(DAY, 0);
  }

  @Override public synchronized void onSensorChanged(SensorEvent event) {
    resetIfNewDay();
    int type = event.sensor.getType();
    long daySteps = prefs.getLong(DAY, 0);

    if (type == Sensor.TYPE_STEP_DETECTOR) {
      daySteps += 1;
      pending = Math.min(pending + 1, 30);
      prefs.edit().putLong(DAY, daySteps).apply();
      publish(daySteps);
      return;
    }

    if (type != Sensor.TYPE_STEP_COUNTER) return;
    long total = (long) event.values[0];
    long previous = prefs.getLong(TOTAL, -1);
    if (previous >= 0 && total >= previous) {
      long delta = total - previous;
      long extra = delta - pending;       // шаги, которые детектор ещё не успел засчитать
      if (extra < 0) extra = 0;
      pending = Math.max(0, pending - delta);
      daySteps += extra;
    } else {
      pending = 0;                        // перезагрузка телефона: счётчик начался заново
    }
    prefs.edit().putLong(TOTAL, total).putLong(DAY, daySteps).apply();
    publish(daySteps);
  }

  @Override public void onAccuracyChanged(Sensor sensor, int accuracy) {}

  private void publish(long daySteps) {
    for (Listener listener : listeners) listener.onSteps(daySteps);
  }

  private void resetIfNewDay() {
    String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    String oldDay = prefs.getString(DAY_KEY, "");
    if (!today.equals(oldDay)) {
      long oldSteps = prefs.getLong(DAY, 0);
      SharedPreferences.Editor editor = prefs.edit();
      // итог прошедшего дня сохраняем в историю
      if (!oldDay.isEmpty() && oldSteps > 0) editor.putLong("hist_" + oldDay, oldSteps);
      editor.putString(DAY_KEY, today).putLong(DAY, 0).apply();
      pending = 0;
    }
  }

  /** История по дням: {"2026-12-17": 8431, ...} — приложение забирает её при открытии. */
  synchronized java.util.Map<String, Long> history() {
    java.util.Map<String, Long> result = new java.util.TreeMap<>();
    for (java.util.Map.Entry<String, ?> entry : prefs.getAll().entrySet()) {
      String key = entry.getKey();
      if (key.startsWith("hist_") && entry.getValue() instanceof Number) {
        result.put(key.substring(5), ((Number) entry.getValue()).longValue());
      }
    }
    return result;
  }
}
