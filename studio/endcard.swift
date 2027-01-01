// Reads the words in pictures with macOS's own text recognition. Usage: endcard a.jpg b.jpg -> one JSON line per picture.
import Foundation
import Vision
import AppKit

for path in CommandLine.arguments.dropFirst() {
  var words: [String] = []
  if let img = NSImage(contentsOfFile: path), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) {
    let req = VNRecognizeTextRequest()
    req.recognitionLevel = .accurate
    req.usesLanguageCorrection = false
    try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
    words = (req.results ?? []).compactMap { $0.topCandidates(1).first?.string }
  }
  let d = try! JSONSerialization.data(withJSONObject: ["path": path, "text": words.joined(separator: " | ")])
  print(String(data: d, encoding: .utf8)!)
}
