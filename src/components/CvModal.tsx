import { Download, ExternalLink } from 'lucide-react'
import { profileConfig } from '../config/site'
import { resolveAssetUrl } from '../utils/media'
import { Modal } from './MediaViewer'

export function CvModal({ close }: { close: () => void }) {
  const isFileProtocol = typeof location !== 'undefined' && location.protocol === 'file:'
  const pdfUrl = resolveAssetUrl(profileConfig.cvPdfPath)

  return (
    <Modal wide label={`Curriculum Vitae · ${profileConfig.name}`} close={close}>
      {isFileProtocol ? (
        <div className="cv-fallback">
          <p>
            Inline PDF preview requires serving over HTTP. You can open or download the PDF file
            directly using the buttons below.
          </p>
        </div>
      ) : (
        <div className="cv-frame-wrap">
          <iframe
            src={pdfUrl}
            title={`CV Preview - ${profileConfig.name}`}
            className="cv-frame"
          />
        </div>
      )}
      <div className="bar viewer-nav">
        <span className="muted-copy">
          Document: <code>{profileConfig.cvFileName}</code>
        </span>
        <div className="footer-links">
          <a className="pill" href={pdfUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} aria-hidden="true" /> Open in new tab
          </a>
          <a className="pill bright" href={pdfUrl} download={profileConfig.cvFileName}>
            <Download size={14} aria-hidden="true" /> Download PDF
          </a>
        </div>
      </div>
    </Modal>
  )
}
