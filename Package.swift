// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "SnakeDesktop",
    platforms: [
        .macOS(.v13),
    ],
    products: [
        .executable(name: "SnakeDesktop", targets: ["SnakeDesktop"]),
    ],
    targets: [
        .executableTarget(
            name: "SnakeDesktop",
            path: "Sources/SnakeDesktop",
            resources: [
                .copy("Resources"),
            ]
        ),
    ]
)
