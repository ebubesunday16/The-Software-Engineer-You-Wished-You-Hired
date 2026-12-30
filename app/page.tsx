import FeaturedProject from '@/component/LandingPage/FeaturedProject'
import ReadingExperience from '@/component/LandingPage/FeaturedProject'
import Finally from '@/component/LandingPage/Finally'
import FunFact from '@/component/LandingPage/FunFact'
import Introduction from '@/component/LandingPage/Introduction'
import IntroLabel from '@/component/LandingPage/IntroLabel'
import MoreIntroduction from '@/component/LandingPage/MoreIntroduction'
import SecondFeaturedProject from '@/component/LandingPage/SecondFeaturedProject'
import Stack from '@/component/LandingPage/Stack'
import TheThingBuilding from '@/component/LandingPage/TheThingBuilding'
import ThirdFeaturedProject from '@/component/LandingPage/ThirdFeaturedProject'
import ZoomZoom from '@/component/LandingPage/ZoomZoom'
import React from 'react'

const Page = () => {
  return (
    <div>
      <ZoomZoom />
      <div className='h-24 sm:h-32 lg:h-40' />
      <FunFact />
      <div className='h-24 sm:h-32 lg:h-40' />
      <IntroLabel>
        <Introduction />
        <MoreIntroduction />
      </IntroLabel>
      <div className='h-24 sm:h-32 lg:h-40' />
      <TheThingBuilding />
      <div className='h-24 sm:h-32 lg:h-40' />
      <FeaturedProject />
      <div className='h-24 sm:h-32 lg:h-40' />
      <SecondFeaturedProject />
      <div className='h-24 sm:h-32 lg:h-40' />
      <ThirdFeaturedProject />
      <div className='h-24 sm:h-32 lg:h-40' />
      <Stack />
      <Finally />
      {/* <ReadingExperience /> */}
    </div>
  )
}

export default Page