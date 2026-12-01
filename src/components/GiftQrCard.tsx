import qrPayment from '../assets/qr-payment.jpg'

export function GiftQrCard() {
  return (
    <div className="bg-white rounded-2xl p-5 border border-brand-border shadow-sm flex flex-col items-center text-center gap-3">
      <div>
        <h2 className="font-semibold text-base text-brand-green">มอบเงินช่วยงานผ่าน PromptPay</h2>
        <p className="text-xs text-brand-muted mt-0.5">สแกน QR ด้านล่างเพื่อร่วมมอบเงินแสดงความยินดีแก่บ่าวสาว</p>
      </div>
      <img
        src={qrPayment}
        alt="QR PromptPay สำหรับมอบเงินแสดงความยินดี"
        className="w-full max-w-[240px] rounded-xl border border-brand-border"
      />
    </div>
  )
}
