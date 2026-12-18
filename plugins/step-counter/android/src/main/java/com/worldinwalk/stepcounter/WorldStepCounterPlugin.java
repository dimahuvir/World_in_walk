package com.worldinwalk.stepcounter;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.content.pm.PackageManager;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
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

  // Закрытие приложения НЕ останавливает шагомер: считает фоновая служба
  @Override protected void handleOnDestroy() {
    engine.removeListener(bridge);
    super.handleOnDestroy();
  }
}
