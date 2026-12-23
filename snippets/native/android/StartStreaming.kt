package io.fishjam.example.docsnippets

import android.util.Log
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import io.fishjam.android.client.DeviceError
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.InitializeDevicesStatus
import io.fishjam.android.client.JoinRoomException
import kotlinx.coroutines.launch

// docs:start initialize-devices
suspend fun startDevices(client: FishjamClient) {
    val result = client.initializeDevices()

    when (result.status) {
        InitializeDevicesStatus.Initialized -> Log.d("Fishjam", "Devices are on")
        InitializeDevicesStatus.AlreadyInitialized -> Log.d("Fishjam", "Already ran")
        InitializeDevicesStatus.InitializedWithErrors,
        InitializeDevicesStatus.Failed -> {
            if (result.errors?.video == DeviceError.NotAllowed) {
                Log.w("Fishjam", "Camera access was denied")
            }
            if (result.errors?.audio == DeviceError.NotAllowed) {
                Log.w("Fishjam", "Microphone access was denied")
            }
        }
    }
}
// docs:end initialize-devices

suspend fun startMicrophoneOnly(client: FishjamClient) {
    // docs:start initialize-audio-only
    val result = client.initializeDevices(enableVideo = false)
    // docs:end initialize-audio-only
    Log.d("Fishjam", result.status.toString())
}

// docs:start join-after-devices
@Composable
fun JoinButton(client: FishjamClient, peerToken: String) {
    val scope = rememberCoroutineScope()

    Button(onClick = {
        scope.launch {
            client.initializeDevices()
            try {
                client.joinRoom(peerToken)
            } catch (e: JoinRoomException) {
                Log.e("Fishjam", "Couldn't join the room: ${e.message}")
            }
        }
    }) {
        Text("Join")
    }
}
// docs:end join-after-devices
