import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode }    from 'html5-qrcode'
import toast              from 'react-hot-toast'
import DashboardShell     from '../../../components/layout/DashboardShell'
import CheckInModal       from '../components/CheckInModal'
import axiosInstance      from '../../../services/axiosInstance'
import { QrIcon, AlertIcon, CheckCircleIcon } from '../components/StaffIcons'
import '../styles/staff.styles.css'

const SCANNER_ID = 'qr-reader'

const QRScannerPage = () => {
  const [scanning, setScanning] = useState(false)
  const [scanData, setScanData] = useState(null)
  const [ticketResult, setTicketResult] = useState(null)
  const [error,    setError]    = useState(null)
  const [processing, setProcessing] = useState(false)
  const scannerRef = useRef(null)
  const busyRef    = useRef(false)

  const startScanner = async () => {
    setError(null)
    setTicketResult(null)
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
  console.log('🔍 [SCAN] Raw text:', JSON.stringify(text), 'Length:', text?.length)
  console.log('🔍 [SCAN] Trimmed:', JSON.stringify(text?.trim()), 'Length:', text?.trim()?.length)
  console.log('🔍 [SCAN] Regex match:', /^[a-f0-9]{32}$/i.test(text?.trim() ?? ''))

  if (busyRef.current) return
  busyRef.current = true
  


    // ─── Try new one-time ticket QR first (UUID hex string) ──
    const isTicketUuid = /^[a-f0-9]{32}$/i.test(text.trim())

    if (isTicketUuid) {
      await stopScanner()
      setProcessing(true)
      try {
        const res = await axiosInstance.post('/attendance/scan-ticket', {
          uuid: text.trim(),
        })
        const data = res.data?.data
        setTicketResult({ success: true, data })
      } catch (err) {
        const msg = err.response?.data?.message
        let usedInfo = null
        try {
          const parsed = JSON.parse(msg)
          if (parsed.code === 'ALREADY_USED') {
            usedInfo = parsed
          }
        } catch { /* not structured */ }

        setTicketResult({
          success: false,
          error  : usedInfo ? null : msg ?? 'Scan failed',
          usedInfo,
        })
      } finally {
        setProcessing(false)
        busyRef.current = false
      }
      return
    }

    // ─── Legacy member profile QR (JSON) ──
    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      toast.error('Invalid QR code format')
      busyRef.current = false
      return
    }

    if (parsed.type !== 'member_checkin' || !parsed.userId) {
      toast.error('Not a valid member QR code')
      busyRef.current = false
      return
    }

    await stopScanner()
    setScanData({
      qrPayload: text,
      memberId : parsed.userId,
    })
    busyRef.current = false
  }

  useEffect(() => {
    return () => { stopScanner() }
  }, [])

  const restartScan = () => {
    setTicketResult(null)
    setScanData(null)
    startScanner()
  }

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">QR Scanner</h1>
              <p className="st-subtitle">
                Scan a member QR or entry ticket QR to check them in
              </p>
            </div>
          </div>

          <div className="st-scanner-wrap">

            <div className="st-scanner-card">
              <div id={SCANNER_ID} className="st-scanner-view" />

              {!scanning && !error && !ticketResult && !processing && (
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

              {processing && (
                <div className="st-scanner-overlay">
                  <div className="st-scanner-overlay-icon">
                    <QrIcon />
                  </div>
                  <h3>Verifying ticket...</h3>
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

            {/* ─── Ticket scan result (success) ─── */}
            {ticketResult?.success && (
              <div style={{
                marginTop: 20,
                padding: 24,
                background: '#f0fdf4',
                border: '2px solid #16a34a',
                borderRadius: 12,
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 40, marginBottom: 8, color: '#16a34a' }}>
                  <CheckCircleIcon />
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#166534' }}>
                  ✓ Checked In
                </div>
                <div style={{
                  marginTop: 12,
                  padding: 14,
                  background: '#fff',
                  borderRadius: 8,
                  border: '1px solid #86efac',
                  textAlign: 'left',
                }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#0a0a0a' }}>
                    {ticketResult.data?.member?.name}
                  </div>
                  <div style={{ fontSize: 12, color: '#737373', marginTop: 2 }}>
                    {ticketResult.data?.member?.phone ?? ticketResult.data?.member?.email}
                  </div>
                  <div style={{ marginTop: 10, fontSize: 13, color: '#404040' }}>
                    <strong>{ticketResult.data?.facility?.name}</strong>
                    {ticketResult.data?.facility?.sport && ` · ${ticketResult.data.facility.sport}`}
                    {ticketResult.data?.booking?.sideLabel && ` · ${ticketResult.data.booking.sideLabel}`}
                  </div>
                  <div style={{ fontSize: 12, color: '#737373', marginTop: 4 }}>
                    {ticketResult.data?.booking?.startTime} – {ticketResult.data?.booking?.endTime}
                  </div>
                </div>
                <button
                  className="st-btn st-btn-primary"
                  onClick={restartScan}
                  style={{ marginTop: 16, width: '100%' }}
                >
                  Scan Next
                </button>
              </div>
            )}

            {/* ─── Ticket scan result (already used) ─── */}
            {ticketResult?.usedInfo && (
              <div style={{
                marginTop: 20,
                padding: 24,
                background: '#fffbeb',
                border: '2px solid #f59e0b',
                borderRadius: 12,
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>⚠️</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#92400e' }}>
                  Ticket Already Used
                </div>
                <div style={{
                  marginTop: 12,
                  padding: 14,
                  background: '#fff',
                  borderRadius: 8,
                  border: '1px solid #fde68a',
                }}>
                  <div style={{ fontSize: 13, color: '#404040' }}>
                    Used by <strong>{ticketResult.usedInfo.memberName ?? 'Unknown'}</strong>
                  </div>
                  <div style={{ fontSize: 12, color: '#737373', marginTop: 4 }}>
                    On {ticketResult.usedInfo.usedAtLabel}
                  </div>
                </div>
                <button
                  className="st-btn st-btn-primary"
                  onClick={restartScan}
                  style={{ marginTop: 16, width: '100%' }}
                >
                  Scan Next
                </button>
              </div>
            )}

            {/* ─── Ticket scan result (other error) ─── */}
            {ticketResult && !ticketResult.success && !ticketResult.usedInfo && (
              <div style={{
                marginTop: 20,
                padding: 24,
                background: '#fef2f2',
                border: '2px solid #dc2626',
                borderRadius: 12,
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>❌</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#991b1b' }}>
                  {ticketResult.error}
                </div>
                <button
                  className="st-btn st-btn-primary"
                  onClick={restartScan}
                  style={{ marginTop: 16, width: '100%' }}
                >
                  Try Again
                </button>
              </div>
            )}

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