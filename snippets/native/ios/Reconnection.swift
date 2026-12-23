import FishjamClient
import SwiftUI

// docs:start banner
struct ReconnectingBanner: View {
    @ObservedObject var client: FishjamClient

    var body: some View {
        switch client.reconnectionStatus {
        case .reconnecting:
            Text("Connection lost. Reconnecting…")
        case .error:
            Text("Couldn't reconnect")
        case .idle:
            EmptyView()
        }
    }
}
// docs:end banner

// docs:start events
func watchReconnection(client: FishjamClient) async {
    for await event in client.events {
        switch event {
        case .reconnectionStarted:
            print("Reconnecting")
        case .reconnected:
            print("Back in the room")
        case .reconnectionRetriesLimitReached:
            print("Gave up")
        default:
            break
        }
    }
}
// docs:end events

func makeClient() -> FishjamClient {
    // docs:start config
    let client = FishjamClient(
        fishjamId: "your-fishjam-id",
        reconnect: ReconnectConfig(maxAttempts: 5, initialDelay: 1, delay: 1)
    )
    // docs:end config
    return client
}

func makeClientWithoutReconnect() -> FishjamClient {
    // docs:start disable
    let client = FishjamClient(
        fishjamId: "your-fishjam-id",
        reconnect: ReconnectConfig(enabled: false)
    )
    // docs:end disable
    return client
}
