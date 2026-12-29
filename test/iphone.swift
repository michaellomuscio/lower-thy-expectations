import XCTest
// a finger on a simulated iPhone that does what test/iphone.mjs says: tap x y, hold x y ms, drag x y x2 y2
final class Finger: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"), port = ProcessInfo.processInfo.environment["PORT"] ?? "8979"
  func ask(_ q: String) -> String {
    var o = ""; let d = DispatchSemaphore(value: 0); var r = URLRequest(url: URL(string: "http://127.0.0.1:\(port)/" + q)!); r.timeoutInterval = 90
    URLSession.shared.dataTask(with: r) { b, _, _ in o = b.flatMap { String(data: $0, encoding: .utf8) } ?? "end"; d.signal() }.resume(); d.wait(); return o
  }
  func at(_ x: Double, _ y: Double) -> XCUICoordinate { app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y)) }
  func testPlay() {
    app.activate()
    // Safari greets a new phone with a tip that lies on top of the page
    let tip = app.staticTexts.matching(NSPredicate(format: "label CONTAINS 'Bookmarks'")).firstMatch
    if tip.waitForExistence(timeout: 2) { let f = app.frame; at(Double(f.width) - 37, Double(f.height) - 254).tap(); Thread.sleep(forTimeInterval: 0.7) }
    var said = "here"
    while true {
      let w = ask("next?" + said).split(separator: " ").map(String.init), n = w.dropFirst().compactMap(Double.init)
      if w.first == "tap" { at(n[0], n[1]).tap() }
      else if w.first == "hold" { at(n[0], n[1]).press(forDuration: n[2] / 1000) }
      else if w.first == "drag" { at(n[0], n[1]).press(forDuration: 0.02, thenDragTo: at(n[2], n[3]), withVelocity: 700, thenHoldForDuration: 0.1) }
      else { return }
      said = "done"
    }
  }
}
