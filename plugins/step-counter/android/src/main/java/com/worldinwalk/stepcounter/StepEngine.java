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
  private long pending = 0;

  // Фильтр от ложных шагов (махание телефоном, тряска): шаги засчитываются,
  // только когда идёт ровный ритм ходьбы — не меньше MIN_RHYTHM шагов подряд.
  private static final int MIN_RHYTHM = 4;
  private static final long MIN_GAP_MS = 250;      // быстрее 4 шагов в секунду — не ходьба
  private static final long MAX_GAP_MS = 1800;     // дольше пауза — ритм сбрасывается
  private long lastStepAt = 0;
  private long lastGap = 0;
  private int rhythm = 0;
  private boolean walking = false;
  private long lastCreditAt = 0;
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

    long now = SystemClock.elapsedRealtime();

    if (type == Sensor.TYPE_STEP_DETECTOR) {
      long gap = lastStepAt == 0 ? Long.MAX_VALUE : now - lastStepAt;
      if (gap < MIN_GAP_MS) return;                       // слишком часто — это тряска
      lastStepAt = now;
      boolean regular = gap <= MAX_GAP_MS && (lastGap == 0 || Math.abs(gap - lastGap) <= Math.max(350, lastGap / 2));
      if (gap > MAX_GAP_MS) { rhythm = 1; walking = false; lastGap = 0; }
      else { rhythm = regular ? rhythm + 1 : 1; lastGap = gap; }

      long credit = 0;
      if (walking) credit = 1;
      else if (rhythm >= MIN_RHYTHM) { walking = true; credit = rhythm; }   // ритм подтверждён — засчитываем накопленные шаги
      if (credit > 0) {
        daySteps += credit;
        pending = Math.min(pending + credit, 30);
        lastCreditAt = now;
        prefs.edit().putLong(DAY, daySteps).putLong(LAST_MOVE, System.currentTimeMillis()).apply();
        publish(daySteps);
      }
      return;
    }

    if (type != Sensor.TYPE_STEP_COUNTER) return;
    long stepsBefore = daySteps;
    long total = (long) event.values[0];
    long previous = prefs.getLong(TOTAL, -1);
    long wallNow = System.currentTimeMillis();
    long lastTs = prefs.getLong(LAST_TS, 0);

    // сколько шагов добавил счётчик с прошлого показания
    long delta = -1;
    if (previous >= 0 && total >= previous) delta = total - previous;
    else if (previous >= 0) delta = total;                 // телефон перезагружался: счётчик начался с нуля

    if (delta > 0) {
      if (detector == null) {
        daySteps += delta;                                 // нет детектора — верим счётчику
      } else if (catchUp) {
        // Датчик не слушали (приложение и служба были закрыты) — засчитываем шаги, но не больше разумного
        long seconds = lastTs > 0 ? Math.max(1, (wallNow - lastTs) / 1000) : 0;
        long plausible = lastTs > 0 ? Math.min(100000, seconds * 3 + 200) : 0;
        daySteps += Math.min(delta, plausible);
        pending = 0;
      } else if (walking && now - lastCreditAt < 12000) {
        long extra = delta - pending;                      // шаги, которые детектор пропустил во время ходьбы
        if (extra < 0) extra = 0;
        pending = Math.max(0, pending - delta);
        daySteps += extra;
      } else {
        pending = 0;                                       // без ритма ходьбы — это тряска, не засчитываем
      }
    } else {
      pending = 0;
    }
    catchUp = false;
    SharedPreferences.Editor editor = prefs.edit().putLong(TOTAL, total).putLong(DAY, daySteps).putLong(LAST_TS, wallNow);
    if (daySteps > stepsBefore) editor.putLong(LAST_MOVE, wallNow);
    editor.apply();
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
