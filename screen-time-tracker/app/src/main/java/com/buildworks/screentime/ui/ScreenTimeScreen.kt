package com.buildworks.screentime.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.buildworks.screentime.data.ScreenTimeSnapshot
import com.buildworks.screentime.ui.components.AppUsageRow
import com.buildworks.screentime.ui.components.PermissionPrompt
import com.buildworks.screentime.ui.components.TotalTimeCard
import com.buildworks.screentime.viewmodel.ScreenTimeUiState

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ScreenTimeScreen(
    state: ScreenTimeUiState,
    onGrantPermission: () -> Unit,
) {
    Scaffold(
        topBar = { TopAppBar(title = { Text("ScreenTime") }) },
    ) { innerPadding ->
        Box(
            modifier = Modifier.fillMaxSize().padding(innerPadding),
            contentAlignment = Alignment.Center,
        ) {
            when (state) {
                is ScreenTimeUiState.Loading -> CircularProgressIndicator()
                is ScreenTimeUiState.PermissionRequired ->
                    PermissionPrompt(onGrantClick = onGrantPermission)
                is ScreenTimeUiState.Ready -> ReadyContent(state.snapshot)
            }
        }
    }
}

@Composable
private fun ReadyContent(snapshot: ScreenTimeSnapshot) {
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        item {
            Spacer(Modifier.height(16.dp))
            TotalTimeCard(totalMs = snapshot.totalTimeMs)
            Spacer(Modifier.height(20.dp))
            Text(
                text = "アプリ別の利用時間",
                style = MaterialTheme.typography.titleMedium,
            )
            Spacer(Modifier.height(4.dp))
        }
        if (snapshot.apps.isEmpty()) {
            item {
                Text(
                    text = "今日はまだ計測データがありません。",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(vertical = 24.dp),
                )
            }
        } else {
            items(snapshot.apps, key = { it.packageName }) { app ->
                AppUsageRow(usage = app, totalMs = snapshot.totalTimeMs)
            }
        }
        item { Spacer(Modifier.height(24.dp)) }
    }
}
