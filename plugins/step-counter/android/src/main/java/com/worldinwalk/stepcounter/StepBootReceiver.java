package com.worldinwalk.stepcounter;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** После перезагрузки телефона или обновления приложения: возвращает напоминание и фоновый шагомер. */
public class StepBootReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context context, Intent intent) {
    String action = intent.getAction();
    if (!Intent.ACTION_BOOT_COMPLETED.equals(action) && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) return;
    ReminderScheduler.schedule(context);
    HealthReminders.scheduleAll(context);
    try {
      StepEngine engine = StepEngine.get(context);
      if (!engine.isEnabled() || !engine.hasPermission()) return;
      Intent service = new Intent(context, StepCounterService.class);
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) context.startForegroundService(service);
      else context.startService(service);
    } catch (Exception ignored) {
      // если система не разрешила запуск — шаги догонятся при открытии приложения
    }
  }
}
