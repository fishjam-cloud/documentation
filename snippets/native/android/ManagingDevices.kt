package io.fishjam.example.docsnippets

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import android.util.Log
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import io.fishjam.android.client.AudioOutputErrorCode
import io.fishjam.android.client.AudioOutputException
import io.fishjam.android.client.DeviceError
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.PermissionStatus
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

// docs:start toggle
@Composable
fun CallControls(client: FishjamClient) {
    val scope = rememberCoroutineScope()
    val isCameraOn by client.isCameraOn.collectAsState()
    val isMicrophoneOn by client.isMicrophoneOn.collectAsState()

    fun run(action: suspend () -> Unit) = scope.launch {
        try {
            action()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.w("Fishjam", "Device toggle failed", e)
        }
    }

    Row {
        Button(onClick = { run { client.toggleCamera() } }) {
            Text(if (isCameraOn) "Camera off" else "Camera on")
        }
        Button(onClick = { run { client.toggleMicrophone() } }) {
            Text(if (isMicrophoneOn) "Mute" else "Unmute")
        }
    }
}
// docs:end toggle

// docs:start switch-camera
suspend fun switchCamera(client: FishjamClient) {
    val cameras = client.cameraDevices()
    val current = client.currentCamera.value
    val next = cameras.firstOrNull { it.front != current?.front }
    if (next != null) {
        try {
            client.selectCamera(next.deviceId)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.w("Fishjam", "Couldn't switch the camera", e)
        }
    }
}
// docs:end switch-camera

// docs:start permissions
suspend fun checkPermissions(client: FishjamClient, context: Context) {
    var status = client.queryCameraPermission()
    if (status == PermissionStatus.Prompt) {
        status = client.requestCameraPermission()
    }
    if (status == PermissionStatus.Denied) {
        val settings = Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.fromParts("package", context.packageName, null)
        ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(settings)
    }
}
// docs:end permissions

// docs:start device-errors
@Composable
fun CameraError(client: FishjamClient) {
    val error by client.cameraDeviceError.collectAsState()

    when (error) {
        DeviceError.NotAllowed -> Text("Allow camera access in Settings")
        DeviceError.NotFound -> Text("No camera found")
        DeviceError.Unknown -> Text("The camera couldn't start")
        null -> Unit
    }
}
// docs:end device-errors

// docs:start audio-output
@Composable
fun AudioOutputPicker(client: FishjamClient) {
    val scope = rememberCoroutineScope()
    val current by client.currentAudioOutput.collectAsState()
    val outputs by client.availableAudioOutputs.collectAsState()

    Column {
        outputs.forEach { output ->
            Button(onClick = {
                scope.launch {
                    try {
                        client.selectAudioOutput(output.id)
                    } catch (e: AudioOutputException) {
                        if (e.code != AudioOutputErrorCode.Superseded) {
                            Log.w("Fishjam", "Couldn't switch to ${output.name}")
                        }
                    }
                }
            }) {
                val marker = if (output.id == current?.id) " (playing)" else ""
                Text(output.name + marker)
            }
        }
    }
}
// docs:end audio-output
