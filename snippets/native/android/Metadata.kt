package io.fishjam.example.docsnippets

import android.util.Log
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.FishjamEvent
import io.fishjam.android.client.PeerWithTracks
// docs:start read-imports
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
// docs:end read-imports
// docs:start build-imports
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
// docs:end build-imports

// docs:start join
suspend fun joinWithMetadata(client: FishjamClient, peerToken: String) {
    client.joinRoom(
        peerToken,
        peerMetadata = buildJsonObject {
            put("name", "Alice")
            put("handRaised", false)
        }
    )
}
// docs:end join

fun raiseHand(client: FishjamClient) {
    // docs:start update
    try {
        client.updatePeerMetadata(
            buildJsonObject {
                put("name", "Alice")
                put("handRaised", true)
            }
        )
    } catch (e: IllegalStateException) {
        Log.w("Fishjam", "Couldn't update metadata: ${e.message}")
    }
    // docs:end update
}

// docs:start read
fun displayName(peer: PeerWithTracks): String? {
    val name = (peer.metadata?.peer as? JsonObject)?.get("name") as? JsonPrimitive
    return name?.takeIf { it.isString }?.content
}
// docs:end read

// docs:start server
fun role(peer: PeerWithTracks): String? {
    val role = (peer.metadata?.server as? JsonObject)?.get("role") as? JsonPrimitive
    return role?.takeIf { it.isString }?.content
}
// docs:end server

// docs:start peer-updated
suspend fun watchUpdates(client: FishjamClient) {
    client.events.collect { event ->
        if (event is FishjamEvent.PeerUpdated) {
            Log.d("Fishjam", "Peer ${event.peer.id} changed their metadata")
        }
    }
}
// docs:end peer-updated
