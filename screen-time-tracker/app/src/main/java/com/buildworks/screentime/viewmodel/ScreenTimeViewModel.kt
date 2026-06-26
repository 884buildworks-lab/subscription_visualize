package com.buildworks.screentime.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.buildworks.screentime.data.ScreenTimeSnapshot
import com.buildworks.screentime.data.UsagePermission
import com.buildworks.screentime.data.UsageRepository
import com.buildworks.screentime.widget.ScreenTimeWidgetProvider
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** UI state for the main screen. */
sealed interface ScreenTimeUiState {
    data object Loading : ScreenTimeUiState
    data object PermissionRequired : ScreenTimeUiState
    data class Ready(val snapshot: ScreenTimeSnapshot) : ScreenTimeUiState
}

class ScreenTimeViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = UsageRepository(application)

    private val _uiState = MutableStateFlow<ScreenTimeUiState>(ScreenTimeUiState.Loading)
    val uiState: StateFlow<ScreenTimeUiState> = _uiState.asStateFlow()

    /** Re-reads usage data; call from onResume so returning from settings refreshes. */
    fun refresh() {
        val context = getApplication<Application>()
        if (!UsagePermission.isGranted(context)) {
            _uiState.value = ScreenTimeUiState.PermissionRequired
            return
        }
        viewModelScope.launch {
            val snapshot = withContext(Dispatchers.IO) { repository.queryToday() }
            _uiState.value = ScreenTimeUiState.Ready(snapshot)
            // Keep the home-screen widget in sync with what the app shows.
            ScreenTimeWidgetProvider.refreshAll(context)
        }
    }
}
