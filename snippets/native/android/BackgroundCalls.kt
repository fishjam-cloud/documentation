package io.fishjam.example.docsnippets

import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.LocalContext
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.ForegroundService
import io.fishjam.android.client.ForegroundServiceConfig
import io.fishjam.android.client.PeerStatus

// docs:start foreground-service
@Composable
fun KeepCallInBackground(client: FishjamClient) {
    val context = LocalContext.current
    val peerStatus by client.peerStatus.collectAsState()

    LaunchedEffect(peerStatus) {
        when (peerStatus) {
            PeerStatus.Connected ->
                ForegroundService.start(
                    context,
                    ForegroundServiceConfig(
                        enableCamera = true,
                        enableMicrophone = true,
                        notificationTitle = "Team standup",
                        notificationContent = "Your call is ongoing. Tap to return."
                    )
                )
            PeerStatus.Idle, is PeerStatus.Error -> ForegroundService.stop(context)
            PeerStatus.Connecting -> Unit
        }
    }
    DisposableEffect(Unit) {
        onDispose { ForegroundService.stop(context) }
    }
}
// docs:end foreground-service
