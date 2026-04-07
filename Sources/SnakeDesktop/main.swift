import AppKit
import Foundation
import SwiftUI
import WebKit

func makeAppIcon(size: CGFloat = 512) -> NSImage {
    let image = NSImage(size: NSSize(width: size, height: size))
    image.lockFocus()

    let bounds = NSRect(x: 0, y: 0, width: size, height: size)
    let background = NSBezierPath(roundedRect: bounds, xRadius: size * 0.22, yRadius: size * 0.22)
    let gradient = NSGradient(colors: [
        NSColor(calibratedRed: 0.97, green: 0.93, blue: 0.86, alpha: 1.0),
        NSColor(calibratedRed: 0.92, green: 0.86, blue: 0.75, alpha: 1.0),
    ])
    gradient?.draw(in: background, angle: -90)

    NSColor(calibratedRed: 0.82, green: 0.75, blue: 0.62, alpha: 1.0).setStroke()
    background.lineWidth = size * 0.025
    background.stroke()

    let boardInset = size * 0.1
    let boardRect = bounds.insetBy(dx: boardInset, dy: boardInset)
    let board = NSBezierPath(roundedRect: boardRect, xRadius: size * 0.08, yRadius: size * 0.08)
    NSColor(calibratedRed: 0.99, green: 0.98, blue: 0.95, alpha: 1.0).setFill()
    board.fill()

    NSColor(calibratedRed: 0.9, green: 0.86, blue: 0.79, alpha: 1.0).setStroke()
    board.lineWidth = size * 0.01
    board.stroke()

    let snake = NSBezierPath()
    snake.move(to: NSPoint(x: size * 0.24, y: size * 0.3))
    snake.curve(
        to: NSPoint(x: size * 0.72, y: size * 0.3),
        controlPoint1: NSPoint(x: size * 0.38, y: size * 0.3),
        controlPoint2: NSPoint(x: size * 0.58, y: size * 0.3)
    )
    snake.curve(
        to: NSPoint(x: size * 0.68, y: size * 0.58),
        controlPoint1: NSPoint(x: size * 0.78, y: size * 0.3),
        controlPoint2: NSPoint(x: size * 0.78, y: size * 0.48)
    )
    snake.curve(
        to: NSPoint(x: size * 0.34, y: size * 0.58),
        controlPoint1: NSPoint(x: size * 0.6, y: size * 0.58),
        controlPoint2: NSPoint(x: size * 0.44, y: size * 0.58)
    )
    snake.curve(
        to: NSPoint(x: size * 0.34, y: size * 0.74),
        controlPoint1: NSPoint(x: size * 0.28, y: size * 0.58),
        controlPoint2: NSPoint(x: size * 0.28, y: size * 0.7)
    )

    NSColor(calibratedRed: 0.24, green: 0.44, blue: 0.25, alpha: 1.0).setStroke()
    snake.lineWidth = size * 0.13
    snake.lineCapStyle = .round
    snake.lineJoinStyle = .round
    snake.stroke()

    let headRect = NSRect(x: size * 0.26, y: size * 0.68, width: size * 0.17, height: size * 0.15)
    let head = NSBezierPath(roundedRect: headRect, xRadius: size * 0.07, yRadius: size * 0.07)
    NSColor(calibratedRed: 0.16, green: 0.31, blue: 0.17, alpha: 1.0).setFill()
    head.fill()

    let eyeColor = NSColor(calibratedRed: 0.97, green: 0.94, blue: 0.86, alpha: 1.0)
    eyeColor.setFill()
    NSBezierPath(ovalIn: NSRect(x: size * 0.305, y: size * 0.755, width: size * 0.022, height: size * 0.022)).fill()
    NSBezierPath(ovalIn: NSRect(x: size * 0.36, y: size * 0.755, width: size * 0.022, height: size * 0.022)).fill()

    let food = NSBezierPath(ovalIn: NSRect(x: size * 0.68, y: size * 0.69, width: size * 0.11, height: size * 0.11))
    NSColor(calibratedRed: 0.8, green: 0.3, blue: 0.24, alpha: 1.0).setFill()
    food.fill()

    image.unlockFocus()
    return image
}

final class AppDelegate: NSObject, NSApplicationDelegate {
    private var window: NSWindow?

    func applicationDidFinishLaunching(_ notification: Notification) {
        let contentView = SnakeRootView()
        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 860, height: 920),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )

        window.title = "Snake"
        window.center()
        window.minSize = NSSize(width: 760, height: 840)
        NSApplication.shared.applicationIconImage = makeAppIcon()
        let hostingView = NSHostingView(rootView: contentView)
        hostingView.frame = window.contentView?.bounds ?? .zero
        hostingView.autoresizingMask = [.width, .height]
        window.contentView = hostingView
        window.makeKeyAndOrderFront(nil)
        self.window = window
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        true
    }
}

struct SnakeRootView: View {
    var body: some View {
        SnakeWebView()
            .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct SnakeWebView: NSViewRepresentable {
    private func resourceRoot() -> URL? {
        let bundleRoot = Bundle.main.resourceURL
        if let bundleRoot, FileManager.default.fileExists(atPath: bundleRoot.path) {
            return bundleRoot
        }

        let workingRoot = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
            .appending(path: "Sources")
            .appending(path: "SnakeDesktop")
            .appending(path: "Resources")
        if FileManager.default.fileExists(atPath: workingRoot.path) {
            return workingRoot
        }

        return bundleRoot
    }

    private func inlineHTML(from resourceURL: URL) -> String? {
        let indexURL = resourceURL.appendingPathComponent("index.html", isDirectory: false)
        let stylesURL = resourceURL.appendingPathComponent("styles.css", isDirectory: false)
        let logicURL = resourceURL.appendingPathComponent("gameLogic.js", isDirectory: false)
        let mainURL = resourceURL.appendingPathComponent("main.js", isDirectory: false)

        guard
            let indexHTML = try? String(contentsOf: indexURL, encoding: .utf8),
            let styles = try? String(contentsOf: stylesURL, encoding: .utf8),
            let gameLogic = try? String(contentsOf: logicURL, encoding: .utf8),
            let mainJS = try? String(contentsOf: mainURL, encoding: .utf8)
        else {
            return nil
        }

        let inlinedMain = mainJS.replacingOccurrences(
            of: """
import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  advanceGame,
  directionFromInput,
} from "./gameLogic.js";

""",
            with: ""
        )

        return indexHTML
            .replacingOccurrences(of: #"<link rel="stylesheet" href="./styles.css" />"#, with: "<style>\(styles)</style>")
            .replacingOccurrences(
                of: #"<script type="module" src="./main.js"></script>"#,
                with: "<script type=\"module\">\n\(gameLogic)\n\n\(inlinedMain)\n</script>"
            )
    }

    func makeNSView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.setValue(true, forKey: "drawsBackground")
        webView.wantsLayer = true
        webView.layer?.backgroundColor = NSColor.white.cgColor
        webView.autoresizingMask = [.width, .height]

        guard
            let resourceURL = resourceRoot(),
            let html = inlineHTML(from: resourceURL)
        else {
            return webView
        }

        webView.loadHTMLString(html, baseURL: resourceURL)
        return webView
    }

    func updateNSView(_ nsView: WKWebView, context: Context) {}
}

@main
struct SnakeDesktopApp {
    static func main() {
        let application = NSApplication.shared
        let delegate = AppDelegate()
        application.delegate = delegate
        application.setActivationPolicy(.regular)
        application.activate(ignoringOtherApps: true)
        application.run()
    }
}
