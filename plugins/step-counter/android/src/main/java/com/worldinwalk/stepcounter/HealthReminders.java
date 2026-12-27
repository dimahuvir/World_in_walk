package com.worldinwalk.stepcounter;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * Напоминания о здоровье: «попей воды» и «встань и пройдись».
 * Работают и при закрытом приложении. Вне выбранных часов (ночью) — тишина.
 */
public class HealthReminders extends BroadcastReceiver {
  private static final String PREFS = "world_in_walk_health";
  private static final String CHANNEL = "world_in_walk_health";
  private static final String ACTION_WATER = "com.worldinwalk.stepcounter.WATER";
  private static final String ACTION_MOVE = "com.worldinwalk.stepcounter.MOVE";
  private static final long MINUTE = 60000L;
  private static final int MAX_MOVE_PER_DAY = 4;   // чтобы не надоедать

  // ---------- Настройки из приложения ----------

  static void save(Context context, boolean water, int waterEvery, boolean move, int moveAfter, int from, int to,
                   String day, int glasses, int waterGoal, long lastDrinkAt, String lang) {
    boolean goodWindow = from >= 0 && to <= 1440 && to - from >= 60;
    prefs(context).edit()
      .putBoolean("water", water)
      .putInt("water_every", Math.max(30, waterEvery))
      .putBoolean("move", move)
      .putInt("move_after", Math.max(30, moveAfter))
      .putInt("from", goodWindow ? from : 540)
      .putInt("to", goodWindow ? to : 1260)
      .putString("day", day)
      .putInt("glasses", glasses)
      .putInt("water_goal", Math.max(1, waterGoal))
      .putLong("last_drink", lastDrinkAt)
      .putString("lang", lang)
      .apply();
  }

  private static SharedPreferences prefs(Context context) {
    return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
  }

  // ---------- Расписание ----------

  static void scheduleAll(Context context) {
    long now = System.currentTimeMillis();
    SharedPreferences p = prefs(context);
    set(context, ACTION_WATER, 7002, p.getBoolean("water", false) ? nextWater(p, now) : 0);
    long lastStep = StepEngine.get(context).lastStepAt();
    set(context, ACTION_MOVE, 7003, p.getBoolean("move", false) ? nextMove(p, lastStep, now) : 0);
  }

  static long nextWater(SharedPreferences p, long now) {
    long every = p.getInt("water_every", 120) * MINUTE;
    if (waterDone(p, now)) return atMinute(now, p.getInt("from", 540), 1);
    long base = Math.max(p.getLong("last_drink", 0), p.getLong("water_notified", 0));
    long due = base > 0 ? base + every : now + every;
    if (due <= now) due = now + 15 * MINUTE;
    return intoWindow(p, due, 0);
  }

  static long nextMove(SharedPreferences p, long lastStep, long now) {
    long after = p.getInt("move_after", 60) * MINUTE;
    long notified = p.getLong("move_notified", 0);
    // если после напоминания человек так и не встал — следующее вдвое позже
    long due = lastStep <= 0 ? now + after : lastStep >= notified ? lastStep + after : notified + 2 * after;
    if (due <= now) due = now + 15 * MINUTE;
    return intoWindow(p, due, p.getInt("move_after", 60));
  }

  /** Сдвигает время в разрешённые часы; delay — через сколько минут после начала дня можно напоминать. */
  static long intoWindow(SharedPreferences p, long time, int delay) {
    int from = p.getInt("from", 540) + delay;
    int to = p.getInt("to", 1260);
    if (from >= to) from = p.getInt("from", 540);
    if (time < atMinute(time, from, 0)) return atMinute(time, from, 0);
    if (time > atMinute(time, to, 0)) return atMinute(time, from, 1);
    return time;
  }

  private static long atMinute(long time, int minuteOfDay, int addDays) {
    Calendar c = Calendar.getInstance();
    c.setTimeInMillis(time);
    c.set(Calendar.HOUR_OF_DAY, minuteOfDay / 60);
    c.set(Calendar.MINUTE, minuteOfDay % 60);
    c.set(Calendar.SECOND, 0);
    c.set(Calendar.MILLISECOND, 0);
    if (addDays > 0) c.add(Calendar.DAY_OF_YEAR, addDays);
    return c.getTimeInMillis();
  }

  private static String dayOf(long time) {
    return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(time));
  }

  private static int glassesToday(SharedPreferences p, long now) {
    return dayOf(now).equals(p.getString("day", "")) ? p.getInt("glasses", 0) : 0;
  }

  private static boolean waterDone(SharedPreferences p, long now) {
    return glassesToday(p, now) >= p.getInt("water_goal", 8);
  }

  private static void set(Context context, String action, int code, long when) {
    try {
      AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
      if (alarms == null) return;
      Intent intent = new Intent(context, HealthReminders.class);
      intent.setAction(action);
      PendingIntent pending = PendingIntent.getBroadcast(context, code, intent, flags());
      if (when <= 0) alarms.cancel(pending);
      else alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pending);
    } catch (Throwable ignored) {
      // если система не разрешила — напоминание просто не придёт
    }
  }

  private static int flags() {
    return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
  }

  // ---------- Показ ----------

  @Override public void onReceive(Context context, Intent intent) {
    try {
      long now = System.currentTimeMillis();
      SharedPreferences p = prefs(context);
      boolean ru = !"en".equals(p.getString("lang", "ru"));
      String action = intent.getAction();
      if (ACTION_WATER.equals(action)) {
        if (shouldRemindWater(p, now)) {
          int glasses = glassesToday(p, now);
          int goal = p.getInt("water_goal", 8);
          show(context, 4103, ru,
            ru ? "Пора попить воды 💧" : "Time for some water 💧",
            ru ? "Сегодня выпито " + glasses + " из " + goal + " стаканов" : glasses + " of " + goal + " glasses today");
          p.edit().putLong("water_notified", now).apply();
        }
      } else if (ACTION_MOVE.equals(action)) {
        StepEngine engine = StepEngine.get(context);
        long lastStep = engine.lastStepAt();
        if (engine.isEnabled() && shouldRemindMove(p, lastStep, now)) {
          long idle = (now - lastStep) / MINUTE;
          String time = idle >= 120 ? idle / 60 + (ru ? " ч" : " h") : idle + (ru ? " мин" : " min");
          show(context, 4104, ru,
            ru ? "Встань и пройдись 🚶" : "Get up and walk 🚶",
            ru ? "Уже " + time + " без движения. Вингс зовёт гулять!" : time + " without moving. Wings wants a walk!");
          String today = dayOf(now);
          int count = today.equals(p.getString("move_day", "")) ? p.getInt("move_count", 0) : 0;
          p.edit().putLong("move_notified", now).putString("move_day", today).putInt("move_count", count + 1).apply();
        }
      }
    } catch (Throwable ignored) {
      // не удалось показать — не страшно
    }
    scheduleAll(context);
  }

  static boolean shouldRemindWater(SharedPreferences p, long now) {
    return p.getBoolean("water", false) && !waterDone(p, now) && inWindow(p, now, 0);
  }

  static boolean shouldRemindMove(SharedPreferences p, long lastStep, long now) {
    int after = p.getInt("move_after", 60);
    if (!p.getBoolean("move", false) || lastStep <= 0) return false;
    if (now - lastStep < (after - 1) * MINUTE || !inWindow(p, now, after)) return false;
    return !dayOf(now).equals(p.getString("move_day", "")) || p.getInt("move_count", 0) < MAX_MOVE_PER_DAY;
  }

  /** Будильник может опоздать на несколько минут, поэтому в конце окна есть небольшой запас. */
  private static boolean inWindow(SharedPreferences p, long now, int delay) {
    return now >= atMinute(now, p.getInt("from", 540) + delay, 0) - MINUTE && now <= atMinute(now, p.getInt("to", 1260), 0) + 10 * MINUTE;
  }

  private static void show(Context context, int id, boolean ru, String title, String text) {
    NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
    if (manager == null) return;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      manager.createNotificationChannel(new NotificationChannel(CHANNEL, ru ? "Вода и движение" : "Water and movement", NotificationManager.IMPORTANCE_DEFAULT));
    }
    Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
      ? new Notification.Builder(context, CHANNEL)
      : new Notification.Builder(context);
    builder.setSmallIcon(android.R.drawable.ic_menu_directions)
      .setContentTitle(title)
      .setContentText(text)
      .setAutoCancel(true);
    Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
    if (launch != null) builder.setContentIntent(PendingIntent.getActivity(context, 0, launch, flags()));
    manager.notify(id, builder.build());
  }
}
