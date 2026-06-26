package com.buildworks.screentime.widget

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import java.util.concurrent.TimeUnit

/**
 * Periodically nudges the widget to recompute today's screen time. WorkManager's
 * minimum period is 15 minutes, which is plenty for a cumulative daily counter.
 */
class ScreenTimeWidgetWorker(
    context: Context,
    params: WorkerParameters,
) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        ScreenTimeWidgetProvider.refreshAll(applicationContext)
        return Result.success()
    }

    companion object {
        private const val WORK_NAME = "screen_time_widget_refresh"

        fun schedule(context: Context) {
            val request = PeriodicWorkRequestBuilder<ScreenTimeWidgetWorker>(
                15, TimeUnit.MINUTES,
            ).build()
            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                request,
            )
        }

        fun cancel(context: Context) {
            WorkManager.getInstance(context).cancelUniqueWork(WORK_NAME)
        }
    }
}
