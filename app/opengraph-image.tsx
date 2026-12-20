import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'SheetBake — supplier price lists, ready for your store.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
	return new ImageResponse(
		(
			<div
				style={{
					display: 'flex',
					width: '100%',
					height: '100%',
					padding: 66,
					background: 'linear-gradient(135deg, #f2fff5 0%, #ffffff 58%, #e8f8ed 100%)',
					color: '#101510',
					fontFamily: 'Arial, sans-serif',
					position: 'relative',
					overflow: 'hidden',
				}}
			>
				<div style={{ position: 'absolute', inset: 0, display: 'flex', opacity: 0.38, backgroundImage: 'linear-gradient(#cfe6d4 1px, transparent 1px), linear-gradient(90deg, #cfe6d4 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
				<div style={{ position: 'absolute', right: -30, top: -130, width: 440, height: 440, borderRadius: 240, background: '#a7e9b9', opacity: 0.38 }} />
				<div style={{ display: 'flex', position: 'relative', flexDirection: 'column', justifyContent: 'space-between', width: '100%', padding: 44, borderRadius: 30, border: '1px solid #d5e9da', background: 'rgba(255,255,255,.82)' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 700 }}>
						<div style={{ display: 'flex', width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', background: '#13833d', color: 'white', fontSize: 20 }}>SB</div>
						SheetBake
					</div>
					<div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
						<div style={{ display: 'flex', fontSize: 64, lineHeight: 1.04, fontWeight: 700 }}>Supplier files,</div>
						<div style={{ display: 'flex', fontSize: 64, lineHeight: 1.04, fontWeight: 700, color: '#13833d' }}>ready for your store.</div>
						<div style={{ display: 'flex', marginTop: 8, fontSize: 24, color: '#68716b' }}>Clean, price and review catalog files in your browser.</div>
					</div>
					<div style={{ display: 'flex', alignItems: 'center', alignSelf: 'flex-start', padding: '16px 22px', borderRadius: 12, background: '#13833d', color: 'white', fontSize: 18, fontWeight: 700 }}>Local-first CSV workflow</div>
				</div>
			</div>
		),
		size,
	)
}
