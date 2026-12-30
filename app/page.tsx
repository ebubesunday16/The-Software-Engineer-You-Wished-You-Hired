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
      <FunFact />
      <IntroLabel>
        <Introduction />
        <MoreIntroduction />
      </IntroLabel>
      <TheThingBuilding />
      <FeaturedProject />
      <SecondFeaturedProject />
      <ThirdFeaturedProject />
      <Stack />
      <Finally />
      {/* <ReadingExperience /> */}
    </div>
  )
}

export default Page