import FeaturedProject from '@/component/LandingPage/FeaturedProject'
import Finally from '@/component/LandingPage/Finally'
import FunFact from '@/component/LandingPage/FunFact'
import GGECLProject from '@/component/LandingPage/GGECLProject'
import IdeliverProject from '@/component/LandingPage/IdeliverProject'
import Introduction from '@/component/LandingPage/Introduction'
import IntroLabel from '@/component/LandingPage/IntroLabel'
import JhinxpayProject from '@/component/LandingPage/JhinxpayProject'
import MoreIntroduction from '@/component/LandingPage/MoreIntroduction'
import Stack from '@/component/LandingPage/Stack'
import TheThingBuilding from '@/component/LandingPage/TheThingBuilding'
import ThirdFeaturedProject from '@/component/LandingPage/ThirdFeaturedProject'
import ZoomZoom from '@/component/LandingPage/ZoomZoom'

const Page = () => {
  return (
    <div>
      <ZoomZoom />
      <div className='h-24 sm:h-32 lg:h-40' />
      <FunFact />
      <div className='h-24 sm:h-32 lg:h-40' />
      <IntroLabel sections={[
        { label: 'Introduction' },
        { label: 'Some of my work', at: 0.15 },
        { label: 'More work', at: 0.45 },
        { label: 'More', at: 0.75 },
      ]}>
        <Introduction />
        <IdeliverProject />
        <JhinxpayProject />
        <MoreIntroduction />
      </IntroLabel>
      <div className='h-24 sm:h-32 lg:h-40' />
      <IntroLabel sections={[{ label: 'More of my work' }]} startCount={5}>
        <GGECLProject />
      </IntroLabel>
      <div className='h-24 sm:h-32 lg:h-40' />
      <TheThingBuilding />
      <div className='h-24 sm:h-32 lg:h-40' />
      
      <Finally />
    </div>
  )
}

export default Page