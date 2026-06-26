package com.buildworks.screentime

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import com.buildworks.screentime.data.UsagePermission
import com.buildworks.screentime.ui.ScreenTimeScreen
import com.buildworks.screentime.ui.theme.ScreenTimeTheme
import com.buildworks.screentime.viewmodel.ScreenTimeViewModel

class MainActivity : ComponentActivity() {

    // AndroidViewModel resolves through the default AndroidViewModelFactory, so the
    // delegate gives us a lifecycle-scoped instance that survives configuration changes.
    private val viewModel: ScreenTimeViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            ScreenTimeTheme {
                val state by viewModel.uiState.collectAsState()
                ScreenTimeScreen(
                    state = state,
                    onGrantPermission = {
                        startActivity(UsagePermission.settingsIntent())
                    },
                )
            }
        }
    }

    override fun onResume() {
        super.onResume()
        // Reload every time we come to the foreground so returning from the
        // usage-access settings screen immediately reflects the new permission.
        viewModel.refresh()
    }
}
