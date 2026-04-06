import fs from 'fs'
import path from 'path'
import pdfParse from 'pdf-parse'
import mammoth from 'mammoth'

/**
 * Extract text from a file on disk.
 * Supports: pdf, docx, txt. DOC returns a graceful message.
 * Returns: { text } or throws Error with friendly message
 */
export async function extractTextFromFile(filePath, originalName, mimeType) {
  console.log('🔎 extractTextFromFile:', originalName, mimeType, filePath)
  const ext = (path.extname(originalName || filePath) || '').toLowerCase()

  try {
    const buffer = fs.readFileSync(filePath)

    if (ext === '.pdf' || mimeType === 'application/pdf') {
      try {
        const data = await pdfParse(buffer)
        const text = data && data.text ? data.text : ''
        console.log('✅ PDF text extraction length:', (text || '').length)
        return { text }
      } catch (e) {
        console.error('❌ PDF parse failed:', e.message)
        throw new Error('Could not parse PDF file. It may be corrupted or encrypted.')
      }
    }

    if (ext === '.docx' || mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      try {
        const result = await mammoth.extractRawText({ buffer })
        const text = result && result.value ? result.value : ''
        console.log('✅ DOCX text extraction length:', (text || '').length)
        return { text }
      } catch (e) {
        console.error('❌ DOCX parse failed:', e.message)
        throw new Error('Could not parse DOCX file. The file may be corrupted.')
      }
    }

    if (ext === '.doc') {
      console.warn('⚠️ DOC file received; DOC parsing not supported in this environment')
      // Graceful handling: return a clear message rather than throwing server error
      throw new Error('DOC files are not directly supported. Please convert to DOCX or PDF and try again.')
    }

    if (ext === '.txt' || mimeType === 'text/plain') {
      const text = buffer.toString('utf8')
      console.log('✅ TXT text extraction length:', (text || '').length)
      return { text }
    }

    console.warn('⚠️ Unsupported extension in extractTextFromFile:', ext)
    throw new Error('Unsupported file type. Supported: .pdf, .docx, .txt')
  } catch (err) {
    console.error('❌ extractTextFromFile error:', err.message)
    throw err
  }
}

export default extractTextFromFile
