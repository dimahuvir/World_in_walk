package com.worldinwalk.stepcounter;

import android.Manifest;
import android.content.SharedPreferences;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.PowerManager;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.contract.ActivityResultContract;
import androidx.health.connect.client.PermissionController;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(name = "WorldStepCounter", permissions = {
  @Permission(strings = { Manifest.permission.ACTIVITY_RECOGNITION }, alias = "activityRecognition"),
  @Permission(strings = { "android.permission.POST_NOTIFICATIONS" }, alias = "notifications")
})
public class WorldStepCounterPlugin extends Plugin {
  private StepEngine engine;

  // Передаёт каждый новый шаг в страницу, пока приложение открыто
  private final StepEngine.Listener bridge = new StepEngine.Listener() {
    @Override public void onSteps(long daySteps) {
      JSObject result = new JSObject();
      result.put("numberOfSteps", daySteps);
      notifyListeners("measurement", result);
    }
  };

  @Override public void load() {
    engine = StepEngine.get(getContext());
  }

  @PluginMethod public void checkPermissions(PluginCall call) {
    JSObject result = new JSObject();
    result.put("activityRecognition", permissionState());
    call.resolve(result);
  }

  @PluginMethod public void requestPermissions(PluginCall call) {
    boolean needActivity = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && !"granted".equals(permissionState());
    boolean needNotifications = Build.VERSION.SDK_INT >= 33
      && getContext().checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED;
    if (needActivity && needNotifications) requestPermissionForAliases(new String[] { "activityRecognition", "notifications" }, call, "permissionCallback");
    else if (needActivity) requestPermissionForAlias("activityRecognition", call, "permissionCallback");
    else if (needNotifications) requestPermissionForAlias("notifications", call, "permissionCallback");
    else resolvePermission(call);
  }

  @PermissionCallback private void permissionCallback(PluginCall call) { resolvePermission(call); }
  private void resolvePermission(PluginCall call) { JSObject result = new JSObject(); result.put("activityRecognition", permissionState()); call.resolve(result); }
  private String permissionState() { return engine.hasPermission() ? "granted" : "denied"; }

  @PluginMethod public void isAvailable(PluginCall call) { JSObject result = new JSObject(); result.put("stepCounting", engine.isAvailable()); call.resolve(result); }

  @PluginMethod public void openSettings(PluginCall call) {
    Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
    intent.setData(Uri.parse("package:" + getContext().getPackageName()));
    getContext().startActivity(intent);
    call.resolve();
  }

  @PluginMethod public void startMeasurementUpdates(PluginCall call) {
    if (!engine.isAvailable()) { call.reject("STEP_SENSOR_NOT_AVAILABLE"); return; }
    if (!engine.hasPermission()) { call.reject("ACTIVITY_RECOGNITION_PERMISSION_REQUIRED"); return; }
    engine.addListener(bridge);
    // Датчик включаем сразу, не дожидаясь службы
    boolean ok = engine.start();
    // Фоновая служба со значком в шторке: считает шаги и при закрытом приложении
    try {
      Context context = getContext();
      Intent service = new Intent(context, StepCounterService.class);
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) context.startForegroundService(service);
      else context.startService(service);
    } catch (Exception ignored) {
      // без службы шаги всё равно считаются, пока приложение открыто
    }
    if (ok) call.resolve(); else call.reject("STEP_SENSOR_START_FAILED");
  }

  @PluginMethod public void stopMeasurementUpdates(PluginCall call) {
    engine.removeListener(bridge);
    engine.stop();
    getContext().stopService(new Intent(getContext(), StepCounterService.class));
    call.resolve();
  }

  @PluginMethod public void getHistory(PluginCall call) {
    JSObject days = new JSObject();
    for (java.util.Map.Entry<String, Long> entry : engine.history().entrySet()) days.put(entry.getKey(), entry.getValue());
    JSObject result = new JSObject();
    result.put("days", days);
    call.resolve(result);
  }

  @PluginMethod public void getMeasurement(PluginCall call) {
    JSObject result = new JSObject();
    result.put("numberOfSteps", engine.daySteps());
    call.resolve(result);
  }

  // ---------- Напоминания ----------

  @PluginMethod public void setReminder(PluginCall call) {
    boolean enabled = !Boolean.FALSE.equals(call.getBoolean("enabled", true));
    int hour = call.getInt("hour", 18);
    int minute = call.getInt("minute", 0);
    int goal = call.getInt("goal", 12000);
    int streak = call.getInt("streak", 0);
    String lang = call.getString("lang", "ru");
    ReminderScheduler.save(getContext(), enabled, hour, minute, goal, streak, lang);
    ReminderScheduler.schedule(getContext());
    call.resolve();
  }

  // Виджет: те же шаги и цель, что на экране приложения
  @PluginMethod public void setWidgetData(PluginCall call) {
    Context context = getContext();
    String day = call.getString("day", "");
    long steps = call.getInt("steps", 0);
    long goal = call.getInt("goal", 8000);
    // запоминаем и счётчик датчика: шаги после закрытия приложения виджет добавит сверху
    SharedPreferences sensor = context.getSharedPreferences(StepEngine.PREFS, Context.MODE_PRIVATE);
    long sensorNow = day.equals(sensor.getString("day_key", "")) ? sensor.getLong("day_steps", 0) : 0;
    context.getSharedPreferences("world_in_walk_widget", Context.MODE_PRIVATE).edit()
      .putString("day", day)
      .putLong("steps", steps)
      .putLong("goal", goal)
      .putLong("sensor", sensorNow)
      .apply();
    context.sendBroadcast(new Intent("com.worldinwalk.UPDATE_WIDGET").setPackage(context.getPackageName()).putExtra("force", true));
    call.resolve();
  }

  // Вода и «встань и пройдись»
  @PluginMethod public void setHealthReminders(PluginCall call) {
    long lastDrinkAt = 0;
    try { lastDrinkAt = Long.parseLong(call.getString("lastDrinkAt", "0")); } catch (Exception ignored) { /* ещё не пил */ }
    HealthReminders.save(getContext(),
      Boolean.TRUE.equals(call.getBoolean("water", false)), call.getInt("waterEvery", 120),
      Boolean.TRUE.equals(call.getBoolean("move", false)), call.getInt("moveAfter", 60),
      call.getInt("from", 540), call.getInt("to", 1260),
      call.getString("day", ""), call.getInt("glasses", 0), call.getInt("waterGoal", 8),
      lastDrinkAt, call.getString("lang", "ru"));
    HealthReminders.scheduleAll(getContext());
    call.resolve();
  }

  // Когда был последний шаг — чтобы питомец знал, что мы засиделись
  @PluginMethod public void getActivityInfo(PluginCall call) {
    JSObject result = new JSObject();
    result.put("lastStepAt", engine.lastStepAt());
    call.resolve(result);
  }

  // ---------- Работа в фоне ----------

  @PluginMethod public void batteryStatus(PluginCall call) {
    boolean unrestricted = true;
    try {
      PowerManager manager = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && manager != null) {
        unrestricted = manager.isIgnoringBatteryOptimizations(getContext().getPackageName());
      }
    } catch (Throwable ignored) {
      // не удалось проверить — считаем, что всё в порядке
    }
    JSObject result = new JSObject();
    result.put("unrestricted", unrestricted);
    call.resolve(result);
  }

  @PluginMethod public void requestBatteryUnrestricted(PluginCall call) {
    try {
      Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
      intent.setData(Uri.parse("package:" + getContext().getPackageName()));
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(intent);
    } catch (Throwable error) {
      try {
        Intent fallback = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(fallback);
      } catch (Throwable ignored) {
        // на этом телефоне экрана нет
      }
    }
    call.resolve();
  }

  // ---------- Health Connect ----------

  private static String healthState(int status) {
    if (status == HealthConnectBridge.SDK_AVAILABLE) return "available";
    if (status == HealthConnectBridge.SDK_UPDATE_REQUIRED) return "update_required";
    return "unavailable";
  }

  @PluginMethod public void healthStatus(final PluginCall call) {
    final int status = HealthConnectBridge.status(getContext());
    if (status != HealthConnectBridge.SDK_AVAILABLE) {
      JSObject result = new JSObject();
      result.put("state", healthState(status));
      result.put("granted", false);
      call.resolve(result);
      return;
    }
    HealthConnectBridge.grantedPermissions(getContext(), new HealthConnectBridge.Callback<Set<String>>() {
      @Override public void done(Set<String> value, Throwable error) {
        JSObject result = new JSObject();
        result.put("state", "available");
        result.put("granted", value != null && value.contains(HealthConnectBridge.READ_STEPS));
        call.resolve(result);
      }
    });
  }

  @PluginMethod public void requestHealthPermission(PluginCall call) {
    try {
      if (!HealthConnectBridge.available(getContext())) { call.reject("HEALTH_CONNECT_UNAVAILABLE"); return; }
      Set<String> permissions = new HashSet<>();
      permissions.add(HealthConnectBridge.READ_STEPS);
      ActivityResultContract<Set<String>, Set<String>> contract = PermissionController.createRequestPermissionResultContract();
      Intent intent = contract.createIntent(getContext(), permissions);
      startActivityForResult(call, intent, "healthPermissionResult");
    } catch (Throwable error) {
      call.reject("HEALTH_PERMISSION_FAILED");
    }
  }

  @ActivityCallback
  private void healthPermissionResult(PluginCall call, ActivityResult activityResult) {
    if (call == null) return;
    boolean granted = false;
    try {
      ActivityResultContract<Set<String>, Set<String>> contract = PermissionController.createRequestPermissionResultContract();
      Set<String> grantedSet = contract.parseResult(activityResult.getResultCode(), activityResult.getData());
      granted = grantedSet != null && grantedSet.contains(HealthConnectBridge.READ_STEPS);
    } catch (Throwable ignored) {
      // считаем, что разрешение не выдано
    }
    JSObject result = new JSObject();
    result.put("granted", granted);
    call.resolve(result);
  }

  @PluginMethod public void getHealthSteps(final PluginCall call) {
    HealthConnectBridge.stepsToday(getContext(), new HealthConnectBridge.Callback<Long>() {
      @Override public void done(Long value, Throwable error) {
        if (error != null || value == null) { call.reject("HEALTH_STEPS_FAILED"); return; }
        JSObject result = new JSObject();
        result.put("steps", value.longValue());
        call.resolve(result);
      }
    });
  }

  @PluginMethod public void getHealthHistory(final PluginCall call) {
    int days = call.getInt("days", 14);
    HealthConnectBridge.history(getContext(), days, new HealthConnectBridge.Callback<Map<String, Long>>() {
      @Override public void done(Map<String, Long> value, Throwable error) {
        JSObject daysObject = new JSObject();
        if (value != null) for (Map.Entry<String, Long> entry : value.entrySet()) daysObject.put(entry.getKey(), entry.getValue().longValue());
        JSObject result = new JSObject();
        result.put("days", daysObject);
        call.resolve(result);
      }
    });
  }

  @PluginMethod public void openHealthConnectInstall(PluginCall call) {
    String[] links = {
      "market://details?id=com.google.android.apps.healthdata",
      "https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata"
    };
    for (String link : links) {
      try {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(link));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        break;
      } catch (Exception ignored) {
        // пробуем следующую ссылку
      }
    }
    call.resolve();
  }

  // Закрытие приложения НЕ останавливает шагомер: считает фоновая служба
  @Override protected void handleOnDestroy() {
    engine.removeListener(bridge);
    super.handleOnDestroy();
  }
}
