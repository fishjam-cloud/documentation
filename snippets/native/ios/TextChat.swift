import FishjamClient
import SwiftUI

// docs:start message
struct TextMessage: Codable {
    let author: String
    let text: String
}
// docs:end message

// docs:start chat
struct TextChatView: View {
    @ObservedObject var client: FishjamClient
    let name: String
    @State private var messages: [TextMessage] = []
    @State private var draft = ""
    @State private var unsubscribe: (() -> Void)?

    var body: some View {
        VStack {
            List(messages.indices, id: \.self) { index in
                Text("\(messages[index].author): \(messages[index].text)")
            }
            TextField("Message", text: $draft)
                .onSubmit(send)
                .disabled(!client.dataChannelReady)
        }
        .task(id: client.peerStatus) {
            if client.peerStatus == .connected {
                await client.initializeDataChannel()
            }
        }
        .onAppear {
            unsubscribe = client.subscribeData(reliable: true) { data in
                let decoded = try? JSONDecoder().decode(TextMessage.self, from: data)
                if let message = decoded {
                    messages.append(message)
                }
            }
        }
        .onDisappear {
            unsubscribe?()
        }
    }

    private func send() {
        guard !draft.isEmpty else { return }
        let message = TextMessage(author: name, text: draft)
        guard let data = try? JSONEncoder().encode(message) else { return }
        client.publishData(data, reliable: true)
        messages.append(message)
        draft = ""
    }
}
// docs:end chat
