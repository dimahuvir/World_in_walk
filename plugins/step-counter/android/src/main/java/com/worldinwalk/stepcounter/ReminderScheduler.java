package com.worldinwalk.stepcounter;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Calendar;

/** Ежедневное напоминание в выбранное время (работает и при закрытом приложении). */
final class ReminderScheduler {
  static final String PREFS = "world_in_walk_reminder";

  private ReminderScheduler() {}

  static void save(Context context, boolean enabled, int hour, int minute, long goal, int streak, String lang) {
    SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    prefs.edit()
      .putBoolean("enabled", enabled)
      .putLong("hour", hour)
      .putLong("minute", minute)
      .putLong("goal", goal)
      .putLong("streak", streak)
      .putString("lang", lang)
      .apply();
  }

  private static PendingIntent pendingIntent(Context context) {
    Intent intent = new Intent(context, ReminderReceiver.class);
    int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
    return PendingIntent.getBroadcast(context, 7001, intent, flags);
  }

  /** Ставит ближайшее напоминание (или отменяет, если они выключены). */
  static void schedule(Context context) {
    try {
      AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
      if (alarms == null) return;
      SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
      PendingIntent pending = pendingIntent(context);
      if (!prefs.getBoolean("enabled", false)) {
        alarms.cancel(pending);
        return;
      }
      Calendar when = Calendar.getInstance();
      when.set(Calendar.HOUR_OF_DAY, (int) prefs.getLong("hour", 18));
      when.set(Calendar.MINUTE, (int) prefs.getLong("minute", 0));
      when.set(Calendar.SECOND, 0);
      when.set(Calendar.MILLISECOND, 0);
      if (when.getTimeInMillis() <= System.currentTimeMillis() + 1000) when.add(Calendar.DAY_OF_YEAR, 1);
      // setAndAllowWhileIdle не требует особых разрешений; срабатывает в пределах нескольких минут
      alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when.getTimeInMillis(), pending);
    } catch (Throwable ignored) {
      // если система не разрешила — напоминание просто не придёт
    }
  }
}
