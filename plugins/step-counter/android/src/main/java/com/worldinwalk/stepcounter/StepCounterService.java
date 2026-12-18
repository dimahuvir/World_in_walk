package com.worldinwalk.stepcounter;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import java.util.Locale;

/** Фоновая служба: держит датчик шагов включённым, пока приложение закрыто. */
public class StepCounterService extends Service implements StepEngine.Listener {
  private static final String CHANNEL = "world_in_walk_steps";
  private static final int NOTIFICATION_ID = 4101;
  private long lastNotify = 0;
  private long lastSteps = -1;

  @Override public void onCreate() {
    super.onCreate();
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      NotificationChannel channel = new NotificationChannel(CHANNEL, "Шагомер / Pedometer", NotificationManager.IMPORTANCE_LOW);
      channel.setShowBadge(false);
      NotificationManager manager = getSystemService(NotificationManager.class);
      if (manager != null) manager.createNotificationChannel(channel);
    }
  }

  @Override public int onStartCommand(Intent intent, int flags, int startId) {
    StepEngine engine = StepEngine.get(this);
    if (!engine.hasPermission() || !engine.isAvailable()) { stopSelf(); return START_NOT_STICKY; }
    try {
      Notification notification = buildNotification(engine.daySteps());
      if (Build.VERSION.SDK_INT >= 34) startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH);
      else startForeground(NOTIFICATION_ID, notification);
    } catch (Exception error) {
      stopSelf();
      return START_NOT_STICKY;
    }
    engine.start();
    engine.addListener(this);
    return START_STICKY;
  }

  @Override public void onSteps(long daySteps) {
    long now = System.currentTimeMillis();
    if (daySteps == lastSteps || now - lastNotify < 2000) return;   // не чаще раза в 2 секунды
    lastNotify = now;
    lastSteps = daySteps;
    NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    if (manager != null) manager.notify(NOTIFICATION_ID, buildNotification(daySteps));
  }

  private Notification buildNotification(long steps) {
    boolean ru = "ru".equals(Locale.getDefault().getLanguage());
    String text = (ru ? "Шагов сегодня: " : "Steps today: ") + steps;
    Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
      ? new Notification.Builder(this, CHANNEL)
      : new Notification.Builder(this);
    builder.setSmallIcon(android.R.drawable.ic_menu_directions)
      .setContentTitle("World in Walk")
      .setContentText(text)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setShowWhen(false);
    Intent launch = getPackageManager().getLaunchIntentForPackage(getPackageName());
    if (launch != null) {
      int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
      builder.setContentIntent(PendingIntent.getActivity(this, 0, launch, flags));
    }
    return builder.build();
  }

  @Override public void onDestroy() {
    StepEngine.get(this).removeListener(this);
    super.onDestroy();
  }

  @Override public IBinder onBind(Intent intent) { return null; }
}
