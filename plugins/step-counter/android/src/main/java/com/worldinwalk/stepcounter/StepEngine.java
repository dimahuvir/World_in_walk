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
import android.os.SystemClock;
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
  private static final String LAST_TS = "sensor_ts";
  private static final String LAST_MOVE = "last_move_at";   // когда был последний засчитанный шаг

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

  // Главный источник — аппаратный счётчик телефона (он сам отсеивает большую часть тряски).
  // Детектор нужен, чтобы цифра росла сразу, пока счётчик ещё не прислал показание.
  private static final int MIN_RHYTHM = 3;         // столько шагов подряд — и это уже ходьба
  private static final long MIN_GAP_MS = 200;      // быстрее 5 шагов в секунду — не шаг
  private static final long MAX_GAP_MS = 2500;     // дольше пауза — проходка закончилась
  private static final long LEAD_TIMEOUT_MS = 30000;
  private long lastStepAt = 0;
  private long rhythm = 0;
  private long lead = 0;             // > 0: детектор впереди счётчика, < 0: счётчик впереди
  private long leadAt = 0;
  private boolean catchUp = false;   // первое показание после запуска: догоняем шаги, пройденные при выключенном датчике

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
    if (ok) { catchUp = true; prefs.edit().putBoolean(ENABLED, true).apply(); }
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

  /** Время последнего шага (0 — ещё не известно). */
  long lastStepAt() { return prefs.getLong(LAST_MOVE, 0); }

  @Override public synchronized void onSensorChanged(SensorEvent event) {
    resetIfNewDay();
    int type = event.sensor.getType();
    long daySteps = prefs.getLong(DAY, 0);
    long stepsBefore = daySteps;
    long now = SystemClock.elapsedRealtime();
    long wallNow = System.currentTimeMillis();
    if (now - leadAt > LEAD_TIMEOUT_MS) lead = 0;

    if (type == Sensor.TYPE_STEP_DETECTOR) {
      // время самого шага, а не доставки события: телефон часто присылает несколько шагов пачкой
      long stepAt = event.timestamp / 1000000L;
      long gap = lastStepAt == 0 ? Long.MAX_VALUE : stepAt - lastStepAt;
      if (gap >= 0 && gap < MIN_GAP_MS) return;          // слишком часто — это тряска
      lastStepAt = stepAt;
      rhythm = gap >= 0 && gap <= MAX_GAP_MS ? rhythm + 1 : 1;
      if (rhythm < MIN_RHYTHM) return;                   // ждём: вдруг это одиночный толчок
      long credit = rhythm == MIN_RHYTHM ? MIN_RHYTHM : 1;
      long covered = Math.min(credit, Math.max(0, -lead));   // счётчик эти шаги уже прислал
      daySteps += credit - covered;
      lead = Math.min(60, lead + credit);
      leadAt = now;
    } else if (type == Sensor.TYPE_STEP_COUNTER) {
      long total = (long) event.values[0];
      long previous = prefs.getLong(TOTAL, -1);
      long lastTs = prefs.getLong(LAST_TS, 0);
      long seconds = lastTs > 0 ? Math.max(1, (wallNow - lastTs) / 1000) : 0;

      // сколько шагов добавил счётчик с прошлого показания
      long delta = 0;
      if (previous >= 0 && total >= previous) delta = total - previous;
      else if (previous >= 0) delta = total;             // телефон перезагружался: счётчик начался с нуля

      // не больше, чем реально пройти за это время
      long plausible = lastTs > 0 ? Math.min(100000, seconds * 4 + 30) : 0;
      delta = Math.min(delta, plausible);

      if (detector == null) {
        daySteps += delta;
      } else if (catchUp) {
        daySteps += delta;                               // приложение было закрыто
        lead = 0;
      } else if (delta > 0) {
        long covered = Math.min(delta, Math.max(0, lead));   // эти шаги уже показал детектор
        daySteps += delta - covered;
        lead = Math.max(-60, lead - delta);
        leadAt = now;
      }
      catchUp = false;
      prefs.edit().putLong(TOTAL, total).putLong(LAST_TS, wallNow).apply();
    } else {
      return;
    }

    if (daySteps > stepsBefore) {
      prefs.edit().putLong(DAY, daySteps).putLong(LAST_MOVE, wallNow).apply();
      publish(daySteps);
    }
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
      lead = 0;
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
