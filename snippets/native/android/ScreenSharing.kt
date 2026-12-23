package io.fishjam.example.docsnippets

import android.content.Context
import android.util.Log
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.ForegroundService
import io.fishjam.android.client.ForegroundServiceConfig
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

// docs:start foreground-screen-share
suspend fun startServiceForScreenShare(context: Context) {
    ForegroundService.start(
        context,
        ForegroundServiceConfig(
            enableCamera = true,
            enableMicrophone = true,
            enableScreenSharing = true
        )
    )
}
// docs:end foreground-screen-share

// docs:start screen-share-button
@Composable
fun ScreenShareButton(client: FishjamClient) {
    val scope = rememberCoroutineScope()
    val sharing by client.isScreenSharing.collectAsState()

    Button(
        onClick = {
            scope.launch {
                try {
                    client.toggleScreenShare()
                } catch (e: CancellationException) {
                    throw e
                } catch (e: SecurityException) {
                    Log.w("Fishjam", "The user didn't allow screen capture")
                } catch (e: Exception) {
                    Log.e("Fishjam", "Screen sharing failed", e)
                }
            }
        }
    ) {
        Text(if (sharing) "Stop sharing" else "Share screen")
    }
}
// docs:end screen-share-button
