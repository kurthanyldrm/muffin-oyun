// swift-tools-version:5.9
import PackageDescription
let package = Package(name: "Rules", platforms: [.iOS(.v16), .macOS(.v13)],
    products: [.library(name: "Rules", targets: ["Rules"])],
    targets: [.target(name: "Rules"), .executableTarget(name: "check", dependencies: ["Rules"])])
