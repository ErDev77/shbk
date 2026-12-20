'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import ThemeToggle from './ThemeToggle'

type AuthPageProps = {
	mode: 'login' | 'register'
}

export default function AuthPage({ mode }: AuthPageProps) {
	const isRegister = mode === 'register'
	const [showPassword, setShowPassword] = useState(false)
	const [message, setMessage] = useState('')

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		setMessage(
			'Account access is not connected yet. Your details were not sent.',
		)
	}

	return (
		<main className='min-h-screen bg-bg text-tx'>
			<header className='mx-auto flex h-[72px] max-w-[1120px] items-center justify-between border-b border-bd px-6 md:px-8'>
				<Link href='/' className='flex items-center gap-2.5 text-lg font-bold'>
					<span className='inline-flex size-7 items-center justify-center rounded-md bg-tx text-xs text-bg'>
						SB
					</span>
					SheetBake
				</Link>

				<div className='flex items-center gap-4 text-sm text-mut'>
					<Link href='/' className='hover:text-tx'>
						Back to site
					</Link>
					<ThemeToggle />
				</div>
			</header>

			<div className='mx-auto grid max-w-[1120px] gap-10 px-6 py-6 md:px-8 md:py-10 lg:min-h-[calc(100vh-72px)] lg:grid-cols-2 lg:items-center'>
				<section className='order-2 relative flex min-h-[480px] flex-col justify-between overflow-hidden rounded-2xl bg-tx p-8 text-bg sm:p-10 lg:order-1 lg:min-h-[600px]'>
					<div
						aria-hidden='true'
						className='pointer-events-none absolute -right-20 -top-20 size-64 rounded-full border border-bg/10'
					/>
					<div
						aria-hidden='true'
						className='pointer-events-none absolute -right-10 -top-10 size-44 rounded-full border border-bg/10'
					/>

					<div className='relative z-10'>
						<p className='flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-bg/60'>
							<span className='size-2 rounded-full bg-okt' />
							SheetBake · Price list workspace
						</p>

						<h2 className='mt-8 max-w-[480px] text-3xl font-bold leading-tight tracking-tight sm:text-4xl'>
							From supplier sheet to storefront, without the busywork.
						</h2>

						<p className='mt-4 max-w-[420px] text-base leading-7 text-bg/70'>
							Keep your cleanup rules close and make every repeat export feel
							easier.
						</p>

						<div className='mt-9 overflow-hidden rounded-xl border border-bg/15 bg-bg/5'>
							<div className='flex items-center justify-between gap-3 border-b border-bg/10 px-4 py-3 text-sm'>
								<span className='truncate font-medium'>
									acme_wholesale_q4.csv
								</span>
								<span className='shrink-0 font-medium text-okt'>4 ready</span>
							</div>

							<div className='space-y-3 px-4 py-4 text-sm'>
								<div className='flex justify-between gap-4'>
									<span className='truncate text-bg/70'>
										Brake pad set front
									</span>
									<span className='font-mono text-okt'>$26.99</span>
								</div>
								<div className='flex justify-between gap-4'>
									<span className='truncate text-bg/70'>Oil filter</span>
									<span className='font-mono text-okt'>$6.99</span>
								</div>
								<div className='flex justify-between gap-4'>
									<span className='truncate text-bg/70'>Spark plug, 4 pcs</span>
									<span className='font-mono text-okt'>$14.99</span>
								</div>
							</div>

							<div className='border-t border-bg/10 px-4 py-3 text-xs text-bg/50'>
								Recipe applied · Shopify export
							</div>
						</div>
					</div>

					<p className='relative z-10 mt-8 text-sm text-bg/60'>
						Your supplier files are processed locally in your browser.
					</p>
				</section>

				<section className='order-1 mx-auto flex w-full max-w-[420px] flex-col justify-center py-5 lg:order-2'>
					<p className='text-sm font-semibold uppercase tracking-[0.14em] text-okt'>
						{isRegister ? 'Get started' : 'Welcome back'}
					</p>

					<h1 className='mt-3 text-4xl font-bold leading-tight tracking-tight'>
						{isRegister ? 'Create your account.' : 'Good to have you back.'}
					</h1>

					<p className='mt-3 text-base leading-7 text-mut'>
						{isRegister
							? 'Save your recipes and make every supplier update easier.'
							: 'Sign in to pick up where your supplier price lists left off.'}
					</p>

					<form onSubmit={handleSubmit} className='mt-8 space-y-5'>
						{isRegister && (
							<label className='lbl' htmlFor='name'>
								Full name
								<input
									id='name'
									name='name'
									type='text'
									autoComplete='name'
									placeholder='Alex Morgan'
									className='field'
									required
								/>
							</label>
						)}

						<label className='lbl' htmlFor='email'>
							Email
							<input
								id='email'
								name='email'
								type='email'
								autoComplete='email'
								placeholder='you@example.com'
								className='field'
								required
							/>
						</label>

						<label className='lbl' htmlFor='password'>
							Password
							<div className='relative'>
								<input
									id='password'
									name='password'
									type={showPassword ? 'text' : 'password'}
									autoComplete={
										isRegister ? 'new-password' : 'current-password'
									}
									placeholder='At least 8 characters'
									minLength={8}
									className='field pr-16'
									required
								/>
								<button
									type='button'
									className='absolute inset-y-0 right-3 text-[13px] font-semibold text-mut hover:text-tx'
									aria-label={showPassword ? 'Hide password' : 'Show password'}
									onClick={() => setShowPassword(value => !value)}
								>
									{showPassword ? 'Hide' : 'Show'}
								</button>
							</div>
						</label>

						<button type='submit' className='btn min-h-12 w-full gap-2'>
							{isRegister ? 'Create account' : 'Sign in'}
							<span aria-hidden='true'>→</span>
						</button>

						<p
							role='status'
							aria-live='polite'
							className='min-h-5 text-sm text-mut'
						>
							{message}
						</p>
					</form>

					<div className='mt-5 border-t border-bd pt-5 text-center text-sm text-mut'>
						{isRegister ? 'Already have an account? ' : 'New to SheetBake? '}
						<Link
							href={isRegister ? '/login' : '/register'}
							className='font-semibold text-tx underline decoration-bd underline-offset-4 hover:decoration-tx'
						>
							{isRegister ? 'Sign in' : 'Create an account'}
						</Link>
					</div>

					<Link
						href='/app'
						className='mt-5 text-center text-sm text-mut hover:text-tx'
					>
						Or try the converter without an account
					</Link>

					<p className='mt-6 text-center text-xs text-mut'>
						Account authentication is not connected yet.
					</p>
				</section>
			</div>
		</main>
	)
}
