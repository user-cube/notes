// Reads the text of handwritten or scanned PDFs with Apple's Vision framework.
// Everything runs on this Mac: pages are drawn in memory, and only text is saved.
//
//   npm run ocr -- notes.pdf
//   npm run ocr -- notes.pdf --pages 81-120

import AppKit
import PDFKit
import Vision

let languages = ["pt-BR", "en-US"]
let outputRoot = URL(fileURLWithPath: ".ocr")
let wordsFile = URL(fileURLWithPath: "scripts/ocr-words.txt")
let usage = "Usage: npm run ocr -- <file.pdf> [--pages 10-25] [--force]"

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

// Arguments

var file: String?
var range: ClosedRange<Int>?
var force = false
var arguments = Array(CommandLine.arguments.dropFirst())

while !arguments.isEmpty {
    let argument = arguments.removeFirst()
    switch argument {
    case "--force":
        force = true
    case "--pages":
        guard !arguments.isEmpty else { fail(usage) }
        let parts = arguments.removeFirst().split(separator: "-", omittingEmptySubsequences: false).map { Int($0) }
        guard (1...2).contains(parts.count), let first = parts[0], let last = parts[parts.count - 1],
              first >= 1, first <= last else { fail(usage) }
        range = first...last
    default:
        guard file == nil, !argument.hasPrefix("-") else { fail(usage) }
        file = argument
    }
}

guard let file else { fail(usage) }
let input = URL(fileURLWithPath: file)
guard FileManager.default.fileExists(atPath: input.path) else { fail("File not found: \(file)") }
guard let document = PDFDocument(url: input) else { fail("Not a readable PDF: \(file)") }
guard !document.isLocked else { fail("The PDF has a password: \(file)") }
guard document.pageCount > 0 else { fail("The PDF has no pages: \(file)") }

let pages = range ?? 1...document.pageCount
guard pages.upperBound <= document.pageCount else { fail("The PDF only has \(document.pageCount) pages.") }

// Technical words that Vision should recognise, one per line
let words = ((try? String(contentsOf: wordsFile, encoding: .utf8)) ?? "")
    .split(whereSeparator: \.isNewline)
    .map { $0.trimmingCharacters(in: .whitespaces) }
    .filter { !$0.isEmpty && !$0.hasPrefix("#") }

let output = outputRoot.appendingPathComponent(input.deletingPathExtension().lastPathComponent)
func target(_ page: Int) -> URL { output.appendingPathComponent(String(format: "p%03d.txt", page)) }

// Do not replace text that may have been corrected by hand
if !force, let page = pages.first(where: { FileManager.default.fileExists(atPath: target($0).path) }) {
    fail("Page \(page) already exists in \(output.relativePath). Use --force to replace it, or --pages to read others.")
}

// OCR

func image(of page: PDFPage) -> CGImage? {
    let size = page.bounds(for: .cropBox).size
    // thumbnail() applies the rotation of the page
    let turned = page.rotation % 180 != 0
    let width = turned ? size.height : size.width
    let height = turned ? size.width : size.height
    let scale = 3000 / max(width, height)
    return page.thumbnail(of: CGSize(width: width * scale, height: height * scale), for: .cropBox)
        .cgImage(forProposedRect: nil, context: nil, hints: nil)
}

func text(of page: PDFPage) throws -> [String] {
    guard let image = image(of: page) else { throw CocoaError(.fileReadCorruptFile) }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.recognitionLanguages = languages
    request.customWords = words
    try VNImageRequestHandler(cgImage: image).perform([request])
    return (request.results ?? []).compactMap { line in
        guard let best = line.topCandidates(1).first else { return nil }
        // The number is the left margin (0-99), which shows how the text is indented
        let margin = String(format: "%02d", min(99, max(0, Int(line.boundingBox.minX * 100))))
        return "\(margin)|\(best.string)\(best.confidence < 0.4 ? "  [?]" : "")"
    }
}

do {
    try FileManager.default.createDirectory(at: output, withIntermediateDirectories: true)
    var blank = 0, unsure = 0
    for number in pages {
        try autoreleasepool {
            let lines = try text(of: document.page(at: number - 1)!)
            if lines.isEmpty { blank += 1 }
            unsure += lines.filter { $0.hasSuffix("[?]") }.count
            try (["=== PAGE \(number)"] + lines).joined(separator: "\n").appending("\n")
                .write(to: target(number), atomically: true, encoding: .utf8)
        }
    }
    print("\(pages.count) pages saved in \(output.relativePath) (\(blank) blank, \(unsure) lines marked [?])")
} catch {
    fail("OCR failed: \(error.localizedDescription)")
}
