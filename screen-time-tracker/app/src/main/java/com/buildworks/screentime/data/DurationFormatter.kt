package com.buildworks.screentime.data

/** Formatting helpers shared between the in-app UI and the home-screen widget. */
object DurationFormatter {

    /** "01:23:45" style clock, used for the timer-like widget display. */
    fun toClock(millis: Long): String {
        val totalSeconds = (millis / 1000).coerceAtLeast(0)
        val hours = totalSeconds / 3600
        val minutes = (totalSeconds % 3600) / 60
        val seconds = totalSeconds % 60
        return "%02d:%02d:%02d".format(hours, minutes, seconds)
    }

    /** "2時間34分" / "12分" style label, used for list rows and summaries. */
    fun toHuman(millis: Long): String {
        val totalMinutes = (millis / 60000).coerceAtLeast(0)
        val hours = totalMinutes / 60
        val minutes = totalMinutes % 60
        return when {
            hours > 0 -> "${hours}時間${minutes}分"
            minutes > 0 -> "${minutes}分"
            else -> "1分未満"
        }
    }
}
