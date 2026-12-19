import { client } from '@/lib/sanity'
import AboutSection from './AboutSection'
import CTASection from './CTASection '
import HeroSection from './HeroSection'
import ServiceSection from './ServiceSection'
import TestimonialSection from './TestimonialSection'
import WorkSection from './WorkSection'
import FestivalOffers from './FestivalOffers'
import { featuredCategoriesQuery } from '@/lib/queries'
import PicknnovateSection from './PicknnovateSection'

const HomePage = async () => {
    const works = await client.fetch(featuredCategoriesQuery)

    return (
        <div>
            <HeroSection />
            <FestivalOffers />
            <AboutSection />
            <ServiceSection />
            <PicknnovateSection />
            <WorkSection works={works} />
            <TestimonialSection />
            <CTASection />
        </div>
    )
}

export default HomePage