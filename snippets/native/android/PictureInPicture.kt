package io.fishjam.example.docsnippets

import androidx.activity.ComponentActivity
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.PictureInPictureController
import io.fishjam.android.client.PipOptions
import io.fishjam.android.client.PipTile

// docs:start pip
@Composable
fun PipCallScreen(client: FishjamClient) {
    val activity = LocalContext.current as ComponentActivity
    val pip = remember(client) { PictureInPictureController(activity, client) }
    DisposableEffect(pip) {
        onDispose { pip.close() }
    }

    Text("In a call")
}
// docs:end pip

fun pipWithOptions(
    activity: ComponentActivity,
    client: FishjamClient
): PictureInPictureController {
    // docs:start pip-options
    val options =
        PipOptions(
            startAutomatically = false,
            placeholderText = "Camera off",
            tiles = listOf(PipTile.ActiveSpeaker, PipTile.ActiveSpeakerScreenShare)
        )
    val pip = PictureInPictureController(activity, client, options)
    // docs:end pip-options
    return pip
}

fun pipManually(pip: PictureInPictureController) {
    // docs:start pip-manual
    pip.startPIP()
    // Later:
    pip.stopPIP()
    // docs:end pip-manual
}
