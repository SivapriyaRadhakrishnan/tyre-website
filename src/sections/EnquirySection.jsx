import { useRef } from 'react'
import { useReveal } from '../animations/hooks'
import { enquiryHref, site } from '../config/site'
import { ArrowRight } from '../components/Icons'

export default function EnquirySection() {
  const root = useRef()
  useReveal(root)

  return (
    <section className="section enquiry" id="enquiry" ref={root} aria-labelledby="enquiry-title">
      <div className="container enquiry__content">
        <p className="eyebrow" data-reveal>
          Enquiry
        </p>
        <h2 className="section-title section-title--xl" id="enquiry-title" data-reveal>
          Let&apos;s find the
          <br />
          <em>right tyre</em> for you.
        </h2>
        <p className="section-lead" data-reveal>
          Tell us about your vehicle or fleet and our specialists will recommend the ideal fitment.
        </p>
        <div className="enquiry__actions" data-reveal>
          <a className="btn btn--solid" href={enquiryHref()}>
            Enquire Now <ArrowRight />
          </a>
          <a className="btn btn--outline" href={`tel:${site.contact.phoneHref}`}>
            Contact Us
          </a>
        </div>
      </div>
    </section>
  )
}
