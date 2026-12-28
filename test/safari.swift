// loads the page in the Mac's own Safari engine, off screen, runs the steps in a JSON file and saves pictures.  safari <url> <steps.json> <width> <height> <folder>
import Cocoa
import WebKit
let a = CommandLine.arguments, url = URL(string: a[1])!, steps = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: a[2]))) as! [[String: Any]], W = Double(a[3])!, H = Double(a[4])!, out = a[5]
final class D: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { print("  [\(m.body)]") ; fflush(stdout) }
  func webViewWebContentProcessDidTerminate(_ w: WKWebView) { print("  [PAGE CRASHED]"); exit(3) }
}
let d = D(), app = NSApplication.shared; app.setActivationPolicy(.prohibited)
let cfg = WKWebViewConfiguration(); cfg.userContentController.add(d, name: "log"); cfg.mediaTypesRequiringUserActionForPlayback = []; cfg.preferences.inactiveSchedulingPolicy = .none; cfg.websiteDataStore = .nonPersistent()
cfg.userContentController.addUserScript(WKUserScript(source: "(()=>{const s=(k)=>(...x)=>{try{webkit.messageHandlers.log.postMessage(k+': '+x.map((v)=>v&&v.stack?v.message+' '+v.stack:String(v)).join(' ').slice(0,900))}catch(e){}};for(const k of ['error','warn'])console[k]=s(k);addEventListener('error',(e)=>s('ERR')(e.message,e.filename&&e.lineno));addEventListener('unhandledrejection',(e)=>s('REJ')(e.reason));})()", injectionTime: .atDocumentStart, forMainFrameOnly: true))
// a test never makes a noise: whatever the page connects to the speakers goes through a fader at zero, from before the page's own first line
cfg.userContentController.addUserScript(WKUserScript(source: "(()=>{const C=AudioNode.prototype.connect;window.__silent=0;AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode&&!(d.context instanceof OfflineAudioContext)){const g=d.context.createGain();g.gain.value=0;C.call(g,d);window.__silent++;return C.call(this,g,...r);}return C.call(this,d,...r);};HTMLMediaElement.prototype.play=function(){return Promise.resolve();};})()", injectionTime: .atDocumentStart, forMainFrameOnly: false))
let win = NSWindow(contentRect: NSRect(x: -4000, y: 100, width: W, height: H), styleMask: .borderless, backing: .buffered, defer: false), v = WKWebView(frame: NSRect(x: 0, y: 0, width: W, height: H), configuration: cfg)
let sel = NSSelectorFromString("_setWindowOcclusionDetectionEnabled:"); if v.responds(to: sel) { typealias F = @convention(c) (AnyObject, Selector, Bool) -> Void; unsafeBitCast(v.method(for: sel), to: F.self)(v, sel, false) }
v.navigationDelegate = d; win.contentView = v; win.orderBack(nil); if url.isFileURL { v.loadFileURL(url, allowingReadAccessTo: URL(fileURLWithPath: "/")) } else { v.load(URLRequest(url: url)) }
@MainActor func go() async {
  for s in steps {
    if let w = s["wait"] as? Double { try? await Task.sleep(nanoseconds: UInt64(w * 1e9)) }
    if let j = s["js"] as? String { do { let r = try await v.callAsyncJavaScript(j, arguments: [:], in: nil, contentWorld: .page); print(s["say"] as? String ?? "js", r ?? "") } catch { print("JS FAILED", error) } ; fflush(stdout) }
    if let n = s["shot"] as? String { do { let c = WKSnapshotConfiguration(); c.afterScreenUpdates = true; let i = try await v.takeSnapshot(configuration: c); let b = NSBitmapImageRep(data: i.tiffRepresentation!)!; try b.representation(using: .jpeg, properties: [.compressionFactor: 0.8])!.write(to: URL(fileURLWithPath: out + "/" + n + ".jpg")) } catch { print("SHOT FAILED", error) } }
  }
  exit(0)
}
Task { @MainActor in await go() }
DispatchQueue.main.asyncAfter(deadline: .now() + 100) { print("TIMED OUT"); exit(4) }
app.run()
