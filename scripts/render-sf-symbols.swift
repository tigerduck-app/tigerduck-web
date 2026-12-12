// Renders the SF Symbols the phone mock shows as masks (white on clear, gray + alpha PNG), from the symbols
// installed with macOS. xinshou approved using SF Symbols in the mock on 2026-12-12, under Apple's
// SF Symbols license (mockups of the app's own UI); see docs/phone-icons.md.
//
//   swift scripts/render-sf-symbols.swift
//
// Reads src/components/phone/ui/sf-symbols.json (mock icon → [symbol, weight]) and writes one PNG
// per symbol to src/components/phone/assets/sf/, and each one's size in points at the manifest's
// point size to src/components/phone/ui/sf-sizes.json.
import AppKit
import ImageIO

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let manifestURL = root.appendingPathComponent("src/components/phone/ui/sf-symbols.json")
let outDir = root.appendingPathComponent("src/components/phone/assets/sf")
let sizesURL = root.appendingPathComponent("src/components/phone/ui/sf-sizes.json")

struct Manifest: Decodable {
  let pointSize: Double
  let icons: [String: [String]]
}

let weights: [String: NSFont.Weight] = [
  "ultralight": .ultraLight, "thin": .thin, "light": .light, "regular": .regular,
  "medium": .medium, "semibold": .semibold, "bold": .bold, "heavy": .heavy, "black": .black,
]

let manifest = try JSONDecoder().decode(Manifest.self, from: Data(contentsOf: manifestURL))
try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
var sizes: [String: [Double]] = [:]

for (icon, entry) in manifest.icons.sorted(by: { $0.key < $1.key }) {
  let symbol = entry[0]
  let weight = weights[entry[1]] ?? .regular
  let config = NSImage.SymbolConfiguration(pointSize: manifest.pointSize, weight: weight, scale: .medium)
  guard let image = NSImage(systemSymbolName: symbol, accessibilityDescription: nil)?.withSymbolConfiguration(config) else {
    FileHandle.standardError.write("no symbol \(symbol) for \(icon)\n".data(using: .utf8)!)
    exit(1)
  }
  let width = Int(image.size.width.rounded(.up))
  let height = Int(image.size.height.rounded(.up))
  var rect = CGRect(x: 0, y: 0, width: width, height: height)
  guard
    let glyph = image.cgImage(forProposedRect: &rect, context: nil, hints: nil),
    let ctx = CGContext(
      data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
      space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
    )
  else { exit(1) }
  // The symbol's coverage, in white: an SVG luminance mask the page fills with its own colour.
  ctx.clip(to: CGRect(x: 0, y: 0, width: width, height: height), mask: glyph)
  ctx.setFillColor(gray: 1, alpha: 1)
  ctx.fill(CGRect(x: 0, y: 0, width: width, height: height))
  guard
    let out = ctx.makeImage(),
    let destination = CGImageDestinationCreateWithURL(outDir.appendingPathComponent("\(symbol).png") as CFURL, "public.png" as CFString, 1, nil)
  else { exit(1) }
  CGImageDestinationAddImage(destination, out, nil)
  CGImageDestinationFinalize(destination)
  sizes[icon] = [Double(image.size.width), Double(image.size.height)].map { ($0 * 100).rounded() / 100 }
}

let encoder = JSONEncoder()
encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
try encoder.encode(sizes).write(to: sizesURL)
print("rendered \(sizes.count) symbols")
