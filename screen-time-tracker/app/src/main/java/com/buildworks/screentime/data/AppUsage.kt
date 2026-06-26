package com.buildworks.screentime.data

/**
 * Foreground usage of a single app within a queried time window.
 *
 * @param packageName  the app's package id, e.g. "com.android.chrome"
 * @param label        human readable name resolved from the package manager
 * @param totalTimeMs  total time the app spent in the foreground, in milliseconds
 */
data class AppUsage(
    val packageName: String,
    val label: String,
    val totalTimeMs: Long,
)
