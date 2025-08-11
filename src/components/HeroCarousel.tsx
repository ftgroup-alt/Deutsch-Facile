import React from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

const images = [
  {
    src: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    alt: "Student learning German",
    titleKey: "index.carousel_slide1_title",
    descriptionKey: "index.carousel_slide1_description",
  },
  {
    src: "https://images.unsplash.com/photo-1522204523234-8729aa607dc7?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    alt: "People taking a test",
    titleKey: "index.carousel_slide2_title",
    descriptionKey: "index.carousel_slide2_description",
  },
  {
    src: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    alt: "Progress tracking dashboard",
    titleKey: "index.carousel_slide3_title",
    descriptionKey: "index.carousel_slide3_description",
  },
];

const HeroCarousel = () => {
  const { t } = useTranslation();
  const [emblaRef] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000, stopOnInteraction: false })]);

  return (
    <div className="embla overflow-hidden rounded-lg shadow-lg max-w-6xl mx-auto">
      <div className="embla__viewport" ref={emblaRef}>
        <div className="embla__container flex">
          {images.map((slide, index) => (
            <div className="embla__slide flex-none w-full relative" key={index}>
              <img
                src={slide.src}
                alt={slide.alt}
                className="w-full h-[400px] md:h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center text-center p-4">
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
                  {t(slide.titleKey)}
                </h2>
                <p className="text-lg md:text-xl text-gray-200 max-w-2xl">
                  {t(slide.descriptionKey)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroCarousel;