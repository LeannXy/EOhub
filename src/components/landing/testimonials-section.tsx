"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { testimonials } from "./data";
import { Container, SectionHeading, sectionSpacing } from "../site/ui";

export default function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  function move(direction: -1 | 1) {
    setActiveIndex(
      (current) => (current + direction + testimonials.length) % testimonials.length,
    );
    trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  }

  const orderedTestimonials = [
    ...testimonials.slice(activeIndex),
    ...testimonials.slice(0, activeIndex),
  ];

  return (
    <section
      className={`${sectionSpacing} overflow-hidden bg-[#e0e3e5]`}
      id="testimonials"
    >
      <Container className="grid grid-cols-1 items-center gap-7 min-[621px]:grid-cols-[minmax(190px,.75fr)_minmax(0,1.4fr)] min-[621px]:gap-6 min-[901px]:grid-cols-[minmax(220px,.75fr)_minmax(0,1.7fr)] min-[901px]:gap-[54px]">
        <div>
          <SectionHeading
            title="Apa Kata Mereka?"
            description="Ribuan klien telah mempercayakan momen berharga mereka kepada platform EOHub."
          />
          <div className="mt-5 flex gap-[10px] min-[621px]:mt-7">
            <button
              className="grid size-[42px] place-items-center rounded-full border border-[#9fa6b1] bg-transparent text-navy transition hover:border-navy hover:bg-navy hover:text-white"
              type="button"
              onClick={() => move(-1)}
              aria-label="Testimoni sebelumnya"
            >
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <button
              className="grid size-[42px] place-items-center rounded-full border border-[#9fa6b1] bg-transparent text-navy transition hover:border-navy hover:bg-navy hover:text-white"
              type="button"
              onClick={() => move(1)}
              aria-label="Testimoni selanjutnya"
            >
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div
          className="-mr-5 flex min-w-0 snap-x snap-mandatory gap-5 overflow-x-auto pr-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[621px]:mr-0 min-[621px]:pr-0"
          ref={trackRef}
          aria-live="polite"
        >
          {orderedTestimonials.map((testimonial) => (
            <article
              className="flex min-h-[220px] basis-full snap-start flex-col rounded-[18px] bg-white p-[22px] min-[621px]:min-h-[230px] min-[621px]:p-[25px] min-[901px]:basis-[calc(50%-10px)]"
              key={testimonial.name}
            >
              <p
                className="mb-[15px] mt-0 text-sm tracking-[1.5px] text-[#efa51a]"
                aria-label="Peringkat 5 dari 5"
              >
                ★★★★★
              </p>
              <blockquote className="mb-[22px] mt-0 flex-1 text-xs leading-[1.8] text-[#5c6470]">
                “{testimonial.quote}”
              </blockquote>
              <div className="flex items-center gap-[11px]">
                <span className="grid size-9 place-items-center rounded-full bg-[#e7e9ec] text-[13px] font-bold text-[#68707d]">
                  {testimonial.name.charAt(0)}
                </span>
                <span>
                  <strong className="mb-[3px] block text-[10px] font-bold text-navy">
                    {testimonial.name}
                  </strong>
                  <small className="block text-[9px] text-muted">
                    {testimonial.role}
                  </small>
                </span>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
