package io.fishjam.example.docsnippets

import android.app.Application
import android.util.Log
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.voip.CallEndedReason
import io.fishjam.android.client.voip.VoIP
import io.fishjam.android.client.voip.VoIPCallStatus
import io.fishjam.android.client.voip.VoIPCurrentCall
import io.fishjam.android.client.voip.VoIPEvent
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

// docs:start application
class CallsApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        VoIP.attach(this)
    }
}
// docs:end application

// docs:start push-token
suspend fun reportPushToken(send: suspend (String) -> Unit) {
    VoIP.token.filterNotNull().collect { token -> send(token) }
}
// docs:end push-token

// docs:start call-controller
class CallController(
    private val client: FishjamClient,
    /** Asks your backend for a peer token for the call's room. */
    private val fetchPeerToken: suspend (roomName: String) -> String
) {
    suspend fun run(): Nothing = coroutineScope {
        launch {
            VoIP.events.collect { event ->
                if (event is VoIPEvent.MuteChanged) setMicrophone(on = !event.muted)
            }
        }
        // callStatus replays its value, so a call answered earlier counts too.
        VoIP.callStatus.collect { status ->
            val call = VoIP.currentCall.value
            when (status) {
                VoIPCallStatus.Connecting ->
                    if (call != null && !call.isOutgoing) answer(call)
                VoIPCallStatus.Available -> leave()
                else -> Unit
            }
        }
    }

    private suspend fun answer(call: VoIPCurrentCall) {
        try {
            client.joinRoom(fetchPeerToken(call.roomName))
            VoIP.reportConnected()
            startMedia(video = call.isVideo)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            VoIP.reportConnectFailed()
        }
    }

    // docs:end call-controller
    // docs:start outgoing-call
    suspend fun call(handle: String, roomName: String) {
        try {
            VoIP.startCall(to = handle, roomName = roomName)
            // Ask your backend to send the push to `handle` here.
            client.joinRoom(fetchPeerToken(roomName))
            // The call connects when the other side joins the room.
            client.roomState.first {
                it.remotePeers.isNotEmpty() ||
                    VoIP.callStatus.value != VoIPCallStatus.Connecting
            }
            if (VoIP.callStatus.value != VoIPCallStatus.Connecting) return
            VoIP.reportConnected()
            startMedia(video = false)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            VoIP.reportConnectFailed()
        }
    }
    // docs:end outgoing-call
    // docs:start call-controller
    private suspend fun startMedia(video: Boolean) {
        try {
            client.startMicrophone()
            if (video) client.startCamera()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.e("Fishjam", "Couldn't start the call media", e)
        }
    }

    private suspend fun setMicrophone(on: Boolean) {
        try {
            if (on) client.startMicrophone() else client.stopMicrophone()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.e("Fishjam", "Couldn't apply the mute from the call UI", e)
        }
    }

    private suspend fun leave() {
        // Leaving the room doesn't stop the microphone.
        if (client.isMicrophoneOn.value) client.stopMicrophone()
        if (client.isCameraOn.value) client.stopCamera()
        client.leaveRoom()
    }
}
// docs:end call-controller

// docs:start end-call
fun hangUp() {
    VoIP.endCall()
}
// docs:end end-call

// docs:start end-on-peer-left
suspend fun endWhenOtherPeerLeaves(client: FishjamClient) {
    var otherPeerJoined = false
    client.roomState.collect { room ->
        if (VoIP.callStatus.value != VoIPCallStatus.Active) {
            otherPeerJoined = false
        } else if (room.remotePeers.isNotEmpty()) {
            otherPeerJoined = true
        } else if (otherPeerJoined) {
            otherPeerJoined = false
            VoIP.endCall(CallEndedReason.Remote)
        }
    }
}
// docs:end end-on-peer-left
