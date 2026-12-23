package io.fishjam.example.docsnippets

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.material3.TextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.PeerStatus
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put

// docs:start message
data class TextMessage(val author: String, val text: String) {
    fun toBytes(): ByteArray = buildJsonObject {
        put("author", author)
        put("text", text)
    }.toString().encodeToByteArray()

    companion object {
        fun fromBytes(bytes: ByteArray): TextMessage? = runCatching {
            val json = Json.parseToJsonElement(bytes.decodeToString()).jsonObject
            TextMessage(
                author = json.getValue("author").jsonPrimitive.content,
                text = json.getValue("text").jsonPrimitive.content
            )
        }.getOrNull()
    }
}
// docs:end message

// docs:start chat
@Composable
fun Chat(client: FishjamClient, name: String) {
    val messages = remember { mutableStateListOf<TextMessage>() }
    var draft by remember { mutableStateOf("") }
    val ready by client.dataChannelReady.collectAsState()
    val peerStatus by client.peerStatus.collectAsState()

    LaunchedEffect(peerStatus) {
        if (peerStatus == PeerStatus.Connected) {
            client.initializeDataChannel()
        }
    }
    DisposableEffect(client) {
        val unsubscribe = client.subscribeData(reliable = true) { bytes ->
            TextMessage.fromBytes(bytes)?.let { messages.add(it) }
        }
        onDispose { unsubscribe() }
    }

    Column {
        LazyColumn {
            items(messages) { message -> Text("${message.author}: ${message.text}") }
        }
        TextField(value = draft, onValueChange = { draft = it })
        Button(enabled = ready && draft.isNotEmpty(), onClick = {
            val message = TextMessage(name, draft)
            client.publishData(message.toBytes(), reliable = true)
            messages.add(message)
            draft = ""
        }) {
            Text("Send")
        }
    }
}
// docs:end chat
