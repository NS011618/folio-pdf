# Folio PDF

[Open Folio PDF on Firebase](https://it0108-folio-pdf.web.app/) · [GitHub Pages mirror](https://ns011618.github.io/folio-pdf/)

Folio provides 17 PDF tools that run in your browser. Your documents stay on your device.

## What you can do

| Task | Tools |
| --- | --- |
| Organize documents | Merge PDFs, split a PDF into individual files, extract, delete or reorder pages |
| Edit pages | Rotate pages, add page numbers or apply a text watermark |
| Office and text | Convert DOCX, XLSX or UTF-8 TXT to PDF. Extract selectable PDF text as DOCX or TXT. |
| Convert files | Combine JPG or PNG images into a PDF, or export PDF pages as JPG or PNG images |
| Reduce file size | Compress scanned documents with three quality settings |

Office exports reflow content. Complex layouts, charts and headers are omitted. Excel uses stored cell values. PDF text extraction does not perform OCR.

## Using Folio

1. Select a tool and choose your files or drag them into the upload area.
2. Adjust the options. For example, enter `3, 1-2` in **Extract pages** to put page 3 first, followed by pages 1 and 2.
3. Run the tool and download the result before closing the dialog. Split PDFs and exported images come in a ZIP archive.

**Keep your original files.** Compression turns pages into images, which removes searchable text, links and interactive forms. If compression would increase the file size, Folio keeps the original. Use unencrypted PDFs. Large files may exceed your browser’s memory.

## Run locally

With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/NS011618/folio-pdf.git
cd folio-pdf
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local app](http://127.0.0.1:8000/). No build step is required.

## Development

The interface lives in [index.html](index.html) and the document processing logic in [app.js](app.js). The repository includes pdf-lib, PDF.js, JSZip and Lucide icons. See [third-party licenses](licenses.txt).

GitHub Pages publishes the repository root from the `main` branch.
