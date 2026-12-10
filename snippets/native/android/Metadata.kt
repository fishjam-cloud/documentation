package io.fishjam.example.docsnippets

import android.util.Log
import io.fishjam.client.FishjamClient
import io.fishjam.client.FishjamEvent
import io.fishjam.client.PeerWithTracks
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

suspend fun joinWithMetadata(client: FishjamClient, peerToken: String) {
    // docs:start join
    client.joinRoom(
        peerToken,
        peerMetadata = buildJsonObject {
            put("name", "Alice")
            put("handRaised", false)
        }
    )
    // docs:end join
}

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
fun displayName(peer: PeerWithTracks): String {
    val name = (peer.metadata?.peer as? JsonObject)?.get("name") as? JsonPrimitive
    return name?.takeIf { it.isString }?.content ?: peer.id
}
// docs:end read

// docs:start server
fun role(peer: PeerWithTracks): String? {
    val role = (peer.metadata?.server as? JsonObject)?.get("role") as? JsonPrimitive
    return role?.takeIf { it.isString }?.content
}
// docs:end server

suspend fun watchUpdates(client: FishjamClient) {
    // docs:start peer-updated
    client.events.collect { event ->
        if (event is FishjamEvent.PeerUpdated) {
            Log.d("Fishjam", "${displayName(event.peer)} changed their metadata")
        }
    }
    // docs:end peer-updated
}
