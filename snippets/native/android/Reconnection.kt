package io.fishjam.example.docsnippets

import android.content.Context
import android.util.Log
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import io.fishjam.client.FishjamClient
import io.fishjam.client.FishjamEvent
import io.fishjam.client.ReconnectConfig
import io.fishjam.client.ReconnectionStatus

// docs:start banner
@Composable
fun ReconnectingBanner(client: FishjamClient) {
    val status by client.reconnectionStatus.collectAsState()

    when (status) {
        ReconnectionStatus.Reconnecting -> Text("Connection lost. Reconnecting…")
        ReconnectionStatus.Error -> Text("Couldn't reconnect")
        ReconnectionStatus.Idle -> Unit
    }
}
// docs:end banner

suspend fun watchReconnection(client: FishjamClient) {
    // docs:start events
    client.events.collect { event ->
        when (event) {
            FishjamEvent.ReconnectionStarted -> Log.d("Fishjam", "Reconnecting")
            FishjamEvent.Reconnected -> Log.d("Fishjam", "Back in the room")
            FishjamEvent.ReconnectionRetriesLimitReached -> Log.d("Fishjam", "Gave up")
            else -> Unit
        }
    }
    // docs:end events
}

fun makeClient(context: Context): FishjamClient {
    // docs:start config
    val client = FishjamClient(
        context,
        fishjamId = "your-fishjam-id",
        reconnect = ReconnectConfig(
            maxAttempts = 5,
            initialDelayMs = 1000,
            delayMs = 1000
        )
    )
    // docs:end config
    return client
}

fun makeClientWithoutReconnect(context: Context): FishjamClient {
    // docs:start disable
    val client = FishjamClient(
        context,
        fishjamId = "your-fishjam-id",
        reconnect = ReconnectConfig(enabled = false)
    )
    // docs:end disable
    return client
}
