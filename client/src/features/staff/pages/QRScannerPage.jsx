import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import CheckInModal from '../components/CheckInModal'
import '../styles/staff.styles.css'

const SCANNER_ID = 'qr-reader'

const QRScannerPage = () => {
  const [scanning, setScanning] = useState(false)
  const [memberId, setMemberId] = useState(null)
  const [error, setError] = useState(null)
  const scannerRef = useRef(null)

  const startScanner = async () => {
    setError(null)
    try {
      const scanner = new Html5Qrcode(SCANNER_ID)
      scannerRef.current = scanner

      const cameras = await Html5Qrcode.getCameras()
      if (!cameras || cameras.length === 0) {
        throw new Error('No camera found on this device')
      }

      const cameraId =
        cameras.find((c) => /back|rear|environment/i.test(c.label))?.id ||
        cameras[cameras.length - 1].id

      await scanner.start(
        cameraId,
        { fps: 10, qrbox: { width: 260, height: 260 } },
        (decodedText) => handleScan(decodedText),
        () => {}
      )
      setScanning(true)
    } catch (err) {
      setError(err.message || 'Failed to start camera')
    }
  }

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
        await scannerRef.current.clear()
      } catch {}
      scannerRef.current = null
    }
    setScanning(false)
  }

 const handleScan = async (text) => {
  // Expected format: "member:{24-char ObjectId}"
  const match = text.match(/^member:([a-f0-9]{24})$/i)
  if (!match) {
    toast.error('Invalid or unrecognized QR code')
    return
  }
  await stopScanner()
  setMemberId(match[1])
}

  useEffect(() => {
    return () => { stopScanner() }
  }, [])

  return (
    <DashboardShell>
      <div className="st-page">
        <div className="st-header">
          <div>
            <h1 className="st-title">QR Scanner</h1>
            <p className="st-subtitle">Scan a member's QR code to check them in</p>
          </div>
        </div>

        <div className="st-scanner-wrap">
          <div className="st-scanner-card">
            <div id={SCANNER_ID} className="st-scanner-view" />

            {!scanning && !error && (
              <div className="st-scanner-overlay">
                <div className="st-scanner-overlay-icon">📷</div>
                <h3>Ready to scan</h3>
                <p>Click below to activate your camera</p>
                <button className="st-btn st-btn-primary" onClick={startScanner}>
                  Start Scanner
                </button>
              </div>
            )}

            {error && (
              <div className="st-scanner-overlay">
                <div className="st-scanner-overlay-icon">⚠️</div>
                <h3>Camera Error</h3>
                <p>{error}</p>
                <button className="st-btn st-btn-primary" onClick={startScanner}>
                  Try Again
                </button>
              </div>
            )}

            {scanning && (
              <div className="st-scanner-frame">
                <span className="st-scanner-corner top-left" />
                <span className="st-scanner-corner top-right" />
                <span className="st-scanner-corner bottom-left" />
                <span className="st-scanner-corner bottom-right" />
                <div className="st-scanner-line" />
              </div>
            )}
          </div>

          <div className="st-scanner-controls">
            {scanning && (
              <button className="st-btn st-btn-ghost" onClick={stopScanner}>
                Stop Scanner
              </button>
            )}
            <p className="st-scanner-hint">
              Or go to <a href="/staff/check-in">Manual Check-in</a> if QR isn't working
            </p>
          </div>
        </div>

        {memberId && (
          <CheckInModal
            memberId={memberId}
            onClose={() => { setMemberId(null); startScanner() }}
            onSuccess={() => setMemberId(null)}
          />
        )}
      </div>
    </DashboardShell>
  )
}

export default QRScannerPage