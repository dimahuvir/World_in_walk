package com.worldinwalk.stepcounter;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

/** Показывает напоминание, если цель дня ещё не выполнена, и ставит следующее на завтра. */
public class ReminderReceiver extends BroadcastReceiver {
  private static final String CHANNEL = "world_in_walk_reminders";
  private static final int NOTIFICATION_ID = 4102;

  @Override public void onReceive(Context context, Intent intent) {
    try {
      SharedPreferences prefs = context.getSharedPreferences(ReminderScheduler.PREFS, Context.MODE_PRIVATE);
      if (prefs.getBoolean("enabled", false)) {
        long goal = Math.max(1, prefs.getLong("goal", 12000));
        long streak = prefs.getLong("streak", 0);
        boolean ru = !"en".equals(prefs.getString("lang", "ru"));
        long steps = StepEngine.get(context).daySteps();
        if (steps < goal) show(context, goal - steps, streak, ru);
      }
    } catch (Throwable ignored) {
      // не удалось показать — не страшно
    }
    ReminderScheduler.schedule(context);   // следующее напоминание — завтра
  }

  private void show(Context context, long left, long streak, boolean ru) {
    NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
    if (manager == null) return;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      manager.createNotificationChannel(new NotificationChannel(CHANNEL, ru ? "Напоминания" : "Reminders", NotificationManager.IMPORTANCE_DEFAULT));
    }
    String title;
    String text;
    if (streak > 0) {
      title = ru ? "Серия: " + streak + " дн. 🔥" : "Streak: " + streak + " days 🔥";
      text = ru ? "Осталось " + left + " шагов до цели — не дай серии прерваться" : left + " steps to your goal — keep the streak alive";
    } else {
      title = ru ? "Время пройтись 👟" : "Time for a walk 👟";
      text = ru ? "Осталось " + left + " шагов до цели дня" : left + " steps left to today's goal";
    }
    Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
      ? new Notification.Builder(context, CHANNEL)
      : new Notification.Builder(context);
    builder.setSmallIcon(android.R.drawable.ic_menu_directions)
      .setContentTitle(title)
      .setContentText(text)
      .setAutoCancel(true);
    Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
    if (launch != null) {
      int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
      builder.setContentIntent(PendingIntent.getActivity(context, 0, launch, flags));
    }
    manager.notify(NOTIFICATION_ID, builder.build());
  }
}
