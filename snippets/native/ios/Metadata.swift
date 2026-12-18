import FishjamClient
import SwiftUI

func joinWithMetadata(client: FishjamClient, peerToken: String) async throws {
    // docs:start join
    try await client.joinRoom(
        peerToken: peerToken,
        peerMetadata: ["name": .string("Alice"), "handRaised": .bool(false)]
    )
    // docs:end join
}

func raiseHand(client: FishjamClient) {
    // docs:start update
    do {
        try client.updatePeerMetadata([
            "name": .string("Alice"),
            "handRaised": .bool(true),
        ])
    } catch {
        print("Couldn't update metadata: \(error.localizedDescription)")
    }
    // docs:end update
}

// docs:start read
func displayName(of peer: PeerWithTracks) -> String {
    if case .object(let fields) = peer.metadata?.peer,
       case .string(let name) = fields["name"] {
        return name
    }
    return peer.id
}
// docs:end read

// docs:start server
func role(of peer: PeerWithTracks) -> String? {
    guard case .object(let fields) = peer.metadata?.server,
          case .string(let role) = fields["role"] else {
        return nil
    }
    return role
}
// docs:end server

func watchUpdates(client: FishjamClient) async {
    // docs:start peer-updated
    for await event in client.events {
        if case .peerUpdated(let peer) = event {
            print("\(displayName(of: peer)) changed their metadata")
        }
    }
    // docs:end peer-updated
}
