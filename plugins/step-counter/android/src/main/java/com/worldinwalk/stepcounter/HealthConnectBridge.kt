package com.worldinwalk.stepcounter

import android.content.Context
import android.os.Handler
import android.os.Looper
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.time.TimeRangeFilter
import java.time.LocalDate
import java.time.ZoneId
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

object HealthConnectBridge {
    const val SDK_AVAILABLE = HealthConnectClient.SDK_AVAILABLE
    const val SDK_UPDATE_REQUIRED = HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED

    @JvmField
    val READ_STEPS: String = HealthPermission.getReadPermission(StepsRecord::class)

    interface Callback<T> {
        fun done(value: T?, error: Throwable?)
    }

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val mainHandler = Handler(Looper.getMainLooper())

    @JvmStatic
    fun status(context: Context): Int = HealthConnectClient.getSdkStatus(context)

    @JvmStatic
    fun available(context: Context): Boolean = status(context) == SDK_AVAILABLE

    @JvmStatic
    fun grantedPermissions(context: Context, callback: Callback<Set<String>>) {
        execute(callback) {
            HealthConnectClient.getOrCreate(context.applicationContext)
                .permissionController.getGrantedPermissions()
        }
    }

    @JvmStatic
    fun stepsToday(context: Context, callback: Callback<Long>) {
        execute(callback) {
            val today = LocalDate.now()
            val zone = ZoneId.systemDefault()
            val response = HealthConnectClient.getOrCreate(context.applicationContext).aggregate(
                AggregateRequest(
                    metrics = setOf(StepsRecord.COUNT_TOTAL),
                    timeRangeFilter = TimeRangeFilter.between(
                        today.atStartOfDay(zone).toInstant(),
                        today.plusDays(1).atStartOfDay(zone).toInstant()
                    )
                )
            )
            response[StepsRecord.COUNT_TOTAL] ?: 0L
        }
    }

    @JvmStatic
    fun history(context: Context, days: Int, callback: Callback<Map<String, Long>>) {
        execute(callback) {
            require(days in 1..366) { "days must be between 1 and 366" }
            val client = HealthConnectClient.getOrCreate(context.applicationContext)
            val today = LocalDate.now()
            val zone = ZoneId.systemDefault()
            val result = sortedMapOf<String, Long>()

            for (offset in days - 1 downTo 0) {
                val date = today.minusDays(offset.toLong())
                val response = client.aggregate(
                    AggregateRequest(
                        metrics = setOf(StepsRecord.COUNT_TOTAL),
                        timeRangeFilter = TimeRangeFilter.between(
                            date.atStartOfDay(zone).toInstant(),
                            date.plusDays(1).atStartOfDay(zone).toInstant()
                        )
                    )
                )
                result[date.toString()] = response[StepsRecord.COUNT_TOTAL] ?: 0L
            }
            result
        }
    }

    private fun <T> execute(callback: Callback<T>, operation: suspend () -> T) {
        scope.launch {
            try {
                val value = operation()
                mainHandler.post { callback.done(value, null) }
            } catch (error: Exception) {
                mainHandler.post { callback.done(null, error) }
            }
        }
    }
}
