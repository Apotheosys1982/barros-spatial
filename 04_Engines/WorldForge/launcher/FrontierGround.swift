import AppKit

final class Launcher: NSObject, NSApplicationDelegate {
    func applicationDidFinishLaunching(_ notification: Notification) {
        let workspace = NSWorkspace.shared
        guard let path = Bundle.main.object(forInfoDictionaryKey: "FrontierGroundPath") as? String,
              FileManager.default.isReadableFile(atPath: path) else {
            showError("The game file could not be found.",
                      "Rebuild the launcher from the Frontier Ground workspace if the game was moved.")
            return
        }
        guard let chrome = workspace.urlForApplication(withBundleIdentifier: "com.google.Chrome") else {
            showError("Google Chrome could not be found.",
                      "Install Google Chrome and reopen Frontier Ground.")
            return
        }
        let options = NSWorkspace.OpenConfiguration()
        options.activates = true
        workspace.open([URL(fileURLWithPath: path)], withApplicationAt: chrome, configuration: options) { _, error in
            DispatchQueue.main.async {
                if let error {
                    self.showError("Chrome could not open Frontier Ground.", error.localizedDescription)
                } else {
                    NSApplication.shared.terminate(nil)
                }
            }
        }
    }

    private func showError(_ title: String, _ message: String) {
        NSApplication.shared.activate(ignoringOtherApps: true)
        let alert = NSAlert()
        alert.messageText = title
        alert.informativeText = message
        alert.addButton(withTitle: "OK")
        alert.runModal()
        NSApplication.shared.terminate(nil)
    }
}

let app = NSApplication.shared
let launcher = Launcher()
app.delegate = launcher
app.run()
