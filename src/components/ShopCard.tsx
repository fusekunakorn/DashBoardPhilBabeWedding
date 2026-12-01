import type { ShopItem } from '../types'

export function ShopCard({ shop }: { shop: ShopItem }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-brand-border flex flex-col">
      {shop.image ? (
        <img src={shop.image} alt={shop.name} loading="lazy" className="w-full h-52 object-cover bg-brand-empty" />
      ) : (
        <div className="w-full h-24 flex items-center justify-center bg-brand-empty text-brand-muted-2 text-xs">
          ไม่มีรูปภาพ
        </div>
      )}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {shop.category && (
            <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-brand-chip text-brand-muted mb-2">
              {shop.category}
            </span>
          )}
          <h3 className="font-semibold text-lg text-brand-green">{shop.name}</h3>
          <p className="text-sm text-brand-text-soft mt-1.5 whitespace-pre-line leading-relaxed">{shop.desc}</p>
        </div>
        <div className="mt-4 pt-3 border-t border-brand-divider space-y-2 text-xs">
          {shop.facebook && (
            <div>
              <span className="font-semibold text-brand-green">FB:</span> {shop.facebook}
            </div>
          )}
          {shop.instagram && (
            <div>
              <span className="font-semibold text-brand-green">IG:</span> @{shop.instagram}
            </div>
          )}
          {shop.lineId && (
            <div>
              <span className="font-semibold text-brand-green">LINE:</span> {shop.lineId}
            </div>
          )}
          {shop.phone && (
            <div>
              <span className="font-semibold text-brand-green">โทร:</span>{' '}
              <a href={`tel:${shop.phone}`} className="underline">
                {shop.phone}
              </a>
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-2">
            {shop.orderLink && (
              <a
                href={shop.orderLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center bg-brand-green text-white py-2 px-3 rounded-lg font-medium"
              >
                ติดต่อ / สั่งซื้อ
              </a>
            )}
            {shop.website && (
              <a
                href={shop.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center bg-brand-brown text-white py-2 px-3 rounded-lg font-medium"
              >
                เว็บไซต์
              </a>
            )}
            {shop.qrLink && (
              <a
                href={shop.qrLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center border border-brand-brown text-brand-brown py-2 px-3 rounded-lg font-medium"
              >
                QR Code
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
