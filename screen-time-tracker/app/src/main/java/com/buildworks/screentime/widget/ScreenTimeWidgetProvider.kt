package com.buildworks.screentime.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.buildworks.screentime.MainActivity
import com.buildworks.screentime.R
import com.buildworks.screentime.data.DurationFormatter
import com.buildworks.screentime.data.UsagePermission
import com.buildworks.screentime.data.UsageRepository
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Renders today's total screen time on the home screen as a timer-style clock.
 *
 * The launcher only redraws the widget on its (coarse) update period, so we also
 * schedule a [ScreenTimeWidgetWorker] to refresh it regularly, and the app pushes
 * an update whenever it reloads data.
 */
class ScreenTimeWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray,
    ) {
        for (id in appWidgetIds) {
            appWidgetManager.updateAppWidget(id, buildRemoteViews(context))
        }
    }

    override fun onEnabled(context: Context) {
        // First widget placed: start the periodic refresh.
        ScreenTimeWidgetWorker.schedule(context)
    }

    override fun onDisabled(context: Context) {
        // Last widget removed: stop refreshing.
        ScreenTimeWidgetWorker.cancel(context)
    }

    private fun buildRemoteViews(context: Context): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.widget_screen_time)

        if (UsagePermission.isGranted(context)) {
            val snapshot = UsageRepository(context).queryToday()
            views.setTextViewText(R.id.widget_time, DurationFormatter.toClock(snapshot.totalTimeMs))
            val updatedAt = SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date())
            views.setTextViewText(
                R.id.widget_subtitle,
                context.getString(R.string.widget_updated_at, updatedAt),
            )
        } else {
            views.setTextViewText(R.id.widget_time, "--:--:--")
            views.setTextViewText(R.id.widget_subtitle, context.getString(R.string.widget_permission_needed))
        }

        // Tapping the widget opens the app.
        val openApp = Intent(context, MainActivity::class.java)
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        val pendingIntent = PendingIntent.getActivity(context, 0, openApp, flags)
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

        return views
    }

    companion object {
        /** Forces an immediate redraw of every placed instance of this widget. */
        fun refreshAll(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, ScreenTimeWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            if (ids.isEmpty()) return
            val intent = Intent(context, ScreenTimeWidgetProvider::class.java).apply {
                action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
            }
            context.sendBroadcast(intent)
        }
    }
}
