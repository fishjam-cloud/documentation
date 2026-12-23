// swift-tools-version: 5.9
// Compiles the Swift snippets of the iOS docs pages against the published SDK.
// Keep the version in step with the one docs/how-to/native/installation.mdx installs.
import PackageDescription

let package = Package(
    name: "DocSnippets",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "DocSnippets", targets: ["DocSnippets"])
    ],
    dependencies: [
        .package(url: "https://github.com/fishjam-cloud/fishjam-ios-client", exact: "0.32.0")
    ],
    targets: [
        .target(
            name: "DocSnippets",
            dependencies: [.product(name: "FishjamClient", package: "fishjam-ios-client")],
            path: ".",
            exclude: ["Package.swift"],
            sources: ["."]
        )
    ]
)
