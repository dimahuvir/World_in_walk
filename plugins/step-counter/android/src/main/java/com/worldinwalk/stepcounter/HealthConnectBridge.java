package com.worldinwalk.stepcounter;

import android.content.Context;
import androidx.health.connect.client.HealthConnectClient;
import androidx.health.connect.client.aggregate.AggregateMetric;
import androidx.health.connect.client.aggregate.AggregationResult;
import androidx.health.connect.client.records.StepsRecord;
import androidx.health.connect.client.request.AggregateRequest;
import androidx.health.connect.client.time.TimeRangeFilter;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Collections;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import kotlin.coroutines.Continuation;
import kotlin.coroutines.CoroutineContext;
import kotlin.coroutines.EmptyCoroutineContext;
import kotlin.coroutines.intrinsics.IntrinsicsKt;

/**
 * Чтение шагов из Health Connect (Google Fit, часы и другие приложения).
 * Библиотека написана на Kotlin, поэтому suspend-функции вызываются через Continuation.
 */
final class HealthConnectBridge {
  static final String READ_STEPS = "android.permission.health.READ_STEPS";

  // значения HealthConnectClient.SDK_*
  static final int SDK_UNAVAILABLE = 1;
  static final int SDK_UPDATE_REQUIRED = 2;
  static final int SDK_AVAILABLE = 3;

  interface Callback<T> { void done(T value, Throwable error); }

  private HealthConnectBridge() {}

  static int status(Context context) {
    try { return HealthConnectClient.getSdkStatus(context); } catch (Throwable error) { return SDK_UNAVAILABLE; }
  }

  static boolean available(Context context) { return status(context) == SDK_AVAILABLE; }

  /** Мост между Kotlin-корутиной и обычным Callback. */
  private static final class Cont<T> implements Continuation<T> {
    private final Callback<T> callback;
    private boolean delivered = false;

    Cont(Callback<T> callback) { this.callback = callback; }

    @Override public CoroutineContext getContext() { return EmptyCoroutineContext.INSTANCE; }

    @Override public void resumeWith(Object result) { deliver(result, callback, this); }
  }

  @SuppressWarnings("unchecked")
  private static <T> void deliver(Object result, Callback<T> callback, Cont<T> owner) {
    if (owner != null) {
      synchronized (owner) {
        if (owner.delivered) return;
        owner.delivered = true;
      }
    }
    if (result != null && "kotlin.Result$Failure".equals(result.getClass().getName())) {
      Throwable error;
      try {
        Field field = result.getClass().getField("exception");
        error = (Throwable) field.get(result);
      } catch (Throwable inner) {
        error = new RuntimeException("Health Connect error");
      }
      callback.done(null, error);
    } else {
      callback.done((T) result, null);
    }
  }

  /** Какие разрешения уже выданы. Метод вызывается через reflection: так сборка не зависит от точной версии библиотеки. */
  static void grantedPermissions(Context context, final Callback<Set<String>> callback) {
    try {
      HealthConnectClient client = HealthConnectClient.getOrCreate(context);
      Object controller = client.getPermissionController();
      Method target = null;
      for (Method method : controller.getClass().getMethods()) {
        if ("getGrantedPermissions".equals(method.getName()) && method.getParameterTypes().length == 1) { target = method; break; }
      }
      if (target == null) { callback.done(null, new RuntimeException("getGrantedPermissions() not found")); return; }
      Cont<Set<String>> continuation = new Cont<Set<String>>(callback);
      Object immediate = target.invoke(controller, continuation);
      if (immediate != IntrinsicsKt.getCOROUTINE_SUSPENDED()) deliver(immediate, callback, continuation);
    } catch (Throwable error) {
      callback.done(null, error);
    }
  }

  /** Сумма шагов за промежуток времени (Health Connect сам убирает дубли между источниками). */
  static void steps(Context context, Instant start, Instant end, final Callback<Long> callback) {
    try {
      HealthConnectClient client = HealthConnectClient.getOrCreate(context);
      Set<AggregateMetric<?>> metrics = Collections.<AggregateMetric<?>>singleton(StepsRecord.COUNT_TOTAL);
      AggregateRequest request = new AggregateRequest(metrics, TimeRangeFilter.between(start, end), Collections.emptySet());
      Callback<AggregationResult> mapper = new Callback<AggregationResult>() {
        @Override public void done(AggregationResult value, Throwable error) {
          if (error != null || value == null) { callback.done(null, error != null ? error : new RuntimeException("empty result")); return; }
          Long total = value.get(StepsRecord.COUNT_TOTAL);
          callback.done(total == null ? 0L : total, null);
        }
      };
      Cont<AggregationResult> continuation = new Cont<AggregationResult>(mapper);
      Object immediate = client.aggregate(request, continuation);
      if (immediate != IntrinsicsKt.getCOROUTINE_SUSPENDED()) deliver(immediate, mapper, continuation);
    } catch (Throwable error) {
      callback.done(null, error);
    }
  }

  /** Шаги за сегодня (с полуночи по местному времени). */
  static void stepsToday(Context context, Callback<Long> callback) {
    ZoneId zone = ZoneId.systemDefault();
    Instant start = LocalDate.now(zone).atStartOfDay(zone).toInstant();
    steps(context, start, Instant.now(), callback);
  }

  /** Итоги за последние дни (без сегодняшнего): {"2026-12-17": 8431, ...}. */
  static void history(Context context, int days, Callback<Map<String, Long>> callback) {
    historyStep(context, 1, Math.max(1, Math.min(days, 30)), new TreeMap<String, Long>(), callback);
  }

  private static void historyStep(final Context context, final int back, final int days, final Map<String, Long> out, final Callback<Map<String, Long>> callback) {
    if (back > days) { callback.done(out, null); return; }
    ZoneId zone = ZoneId.systemDefault();
    final LocalDate date = LocalDate.now(zone).minusDays(back);
    Instant start = date.atStartOfDay(zone).toInstant();
    Instant end = date.plusDays(1).atStartOfDay(zone).toInstant();
    steps(context, start, end, new Callback<Long>() {
      @Override public void done(Long value, Throwable error) {
        if (error == null && value != null && value > 0) out.put(date.toString(), value);
        historyStep(context, back + 1, days, out, callback);   // ошибка за один день не мешает остальным
      }
    });
  }
}
