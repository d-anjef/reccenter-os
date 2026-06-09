import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode }    from 'html5-qrcode'
import toast              from 'react-hot-toast'
import DashboardShell     from '../../../components/layout/DashboardShell'
import CheckInModal       from '../components/CheckInModal'
import { QrIcon, AlertIcon } from '../components/StaffIcons'
import '../styles/staff.styles.css'

const SCANNER_ID = 'qr-reader'

const QRScannerPage = () => {
  const [scanning, setScanning] = useState(false)
  const [scanData, setScanData] = useState(null)
  const [error,    setError]    = useState(null)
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
        cameras.find((c) => /back|rear|environment/i.test(c.label))?.id
        ?? cameras[cameras.length - 1].id

      await scanner.start(
        cameraId,
        { fps: 10, qrbox: { width: 260, height: 260 } },
        (decodedText) => handleScan(decodedText),
        () => {}
      )
      setScanning(true)
    } catch (err) {
      setError(err.message ?? 'Failed to start camera')
    }
  }

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
        await scannerRef.current.clear()
      } catch { /* ignore */ }
      scannerRef.current = null
    }
    setScanning(false)
  }

  const handleScan = async (text) => {
    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      toast.error('Invalid QR code format')
      return
    }

    if (parsed.type !== 'member_checkin' || !parsed.userId) {
      toast.error('Not a valid member QR code')
      return
    }

    await stopScanner()
    setScanData({
      qrPayload: text,
      memberId : parsed.userId,
    })
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => { stopScanner() }
  }, [])

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">QR Scanner</h1>
              <p className="st-subtitle">
                Scan a member's QR code to check them in
              </p>
            </div>
          </div>

          <div className="st-scanner-wrap">

            <div className="st-scanner-card">
              <div id={SCANNER_ID} className="st-scanner-view" />

              {!scanning && !error && (
                <div className="st-scanner-overlay">
                  <div className="st-scanner-overlay-icon">
                    <QrIcon />
                  </div>
                  <h3>Ready to scan</h3>
                  <p>Click below to activate your camera</p>
                  <button
                    className="st-btn st-btn-primary"
                    onClick={startScanner}
                    style={{ marginTop: 8 }}
                  >
                    Start Scanner
                  </button>
                </div>
              )}

              {error && (
                <div className="st-scanner-overlay">
                  <div
                    className="st-scanner-overlay-icon"
                    style={{
                      background: 'var(--st-red-bg)',
                      borderColor: 'var(--st-red-border)',
                    }}
                  >
                    <AlertIcon />
                  </div>
                  <h3>Camera Error</h3>
                  <p>{error}</p>
                  <button
                    className="st-btn st-btn-primary"
                    onClick={startScanner}
                    style={{ marginTop: 8 }}
                  >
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
                <button
                  className="st-btn st-btn-ghost"
                  onClick={stopScanner}
                >
                  Stop Scanner
                </button>
              )}
              <p className="st-scanner-hint">
                Or use <a href="/staff/check-in">Manual Check-in</a> if QR isn't working
              </p>
            </div>

          </div>

        </div>
      </div>

      {scanData && (
        <CheckInModal
          mode="qr"
          qrPayload={scanData.qrPayload}
          memberId={scanData.memberId}
          onClose={() => {
            setScanData(null)
            startScanner()
          }}
          onSuccess={() => setScanData(null)}
        />
      )}
    </DashboardShell>
  )
}

export default QRScannerPage