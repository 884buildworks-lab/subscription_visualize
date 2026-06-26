package com.buildworks.screentime.data

import android.content.Context
import android.content.pm.PackageManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import java.util.Calendar

/** Aggregated screen-time result for a single query window. */
data class ScreenTimeSnapshot(
    val totalTimeMs: Long,
    val apps: List<AppUsage>,
)

/**
 * Reads device usage through [UsageStatsManager] and turns the raw event stream
 * into per-app foreground durations.
 *
 * We compute durations from the event stream (RESUMED -> PAUSED pairs) rather than
 * relying on [UsageStatsManager.queryAndAggregateUsageStats], because the aggregated
 * buckets can span far beyond the requested window and overcount "today".
 */
class UsageRepository(private val context: Context) {

    private val usageStatsManager: UsageStatsManager by lazy {
        context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
    }

    /** Screen time accumulated since local midnight up to now. */
    fun queryToday(): ScreenTimeSnapshot {
        val now = System.currentTimeMillis()
        val startOfDay = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis
        return query(startOfDay, now)
    }

    /** Screen time accumulated within an arbitrary [begin, end] window. */
    fun query(begin: Long, end: Long): ScreenTimeSnapshot {
        val durations = foregroundDurations(begin, end)
        val packageManager = context.packageManager

        val apps = durations
            .filter { it.value > 0 && it.key != context.packageName }
            .map { (pkg, time) ->
                AppUsage(
                    packageName = pkg,
                    label = resolveLabel(packageManager, pkg),
                    totalTimeMs = time,
                )
            }
            .sortedByDescending { it.totalTimeMs }

        return ScreenTimeSnapshot(
            totalTimeMs = apps.sumOf { it.totalTimeMs },
            apps = apps,
        )
    }

    /**
     * Walks the usage event stream and sums the time each package spent in the
     * foreground. Apps still in the foreground at [end] are counted up to [end].
     */
    private fun foregroundDurations(begin: Long, end: Long): Map<String, Long> {
        val events = usageStatsManager.queryEvents(begin, end)
        val resumedAt = HashMap<String, Long>()
        val totals = HashMap<String, Long>()
        val event = UsageEvents.Event()

        while (events.hasNextEvent()) {
            events.getNextEvent(event)
            val pkg = event.packageName ?: continue
            when (event.eventType) {
                UsageEvents.Event.MOVE_TO_FOREGROUND -> resumedAt[pkg] = event.timeStamp
                UsageEvents.Event.MOVE_TO_BACKGROUND -> {
                    val start = resumedAt.remove(pkg) ?: continue
                    if (event.timeStamp > start) {
                        totals[pkg] = (totals[pkg] ?: 0L) + (event.timeStamp - start)
                    }
                }
            }
        }

        // Anything still foregrounded when the window ends is counted up to `end`.
        for ((pkg, start) in resumedAt) {
            if (end > start) {
                totals[pkg] = (totals[pkg] ?: 0L) + (end - start)
            }
        }
        return totals
    }

    private fun resolveLabel(pm: PackageManager, packageName: String): String =
        try {
            val info = pm.getApplicationInfo(packageName, 0)
            pm.getApplicationLabel(info).toString()
        } catch (e: PackageManager.NameNotFoundException) {
            packageName
        }
}
