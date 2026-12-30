'use client'
import { BluePattern, Hashtag } from '@/assets/svg'

const FunFact = () => {
  return (
    <div className='bg-brand-black pt-56 pb-16 overflow-hidden'>
      <div className='px-4 sm:px-8 lg:px-12 max-w-[1200px] mx-auto'>
        <div className='relative overflow-hidden bg-primary w-full rounded-[36px]'>

          {/* Blue pattern */}
          <BluePattern
            className='absolute inset-0 w-full h-full'
            preserveAspectRatio='xMidYMid slice'
          />

          {/* Content */}
          <div className='relative z-10 flex flex-col items-center justify-between gap-y-8 min-h-[360px] sm:min-h-[500px] lg:min-h-[620px] px-6 sm:px-12 lg:px-16 py-10 sm:py-14 lg:py-16'>

            <div className='text-center'>
              <p className='font-semibold text-sm sm:text-base text-black leading-snug'>
                Here&apos;s a fun fact:<br />
                I close that gap
              </p>
            </div>

            <p className='font-champBlack text-black text-center text-[26px] sm:text-[38px] lg:text-[48px] leading-tight max-w-[800px]'>
              Products need to be understood,{' '}
              imagined, and engineered.
            </p>

            <div className='w-full flex justify-end'>
              <div className='flex items-center justify-center w-[72px] h-[72px] sm:w-[120px] sm:h-[120px] lg:w-[176px] lg:h-[176px] bg-primary rounded-full border border-[#242525]'>
                <Hashtag className='w-[48px] h-[48px] sm:w-[80px] sm:h-[80px] lg:w-[116px] lg:h-[116px]' />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default FunFact
