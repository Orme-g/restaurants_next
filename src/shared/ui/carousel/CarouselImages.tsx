"use client";
// Styles in globals.scss
import React, { useState } from "react";
import Image from "next/image";
import useFancybox from "@/shared/lib/useFancybox";
import { Swiper, SwiperSlide } from "swiper/react";
import { Swiper as SwiperCore } from "swiper/types";
import { FreeMode, Thumbs } from "swiper/modules";
import CarouselButton from "../buttons/carousel-button/carouselButton";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/thumbs";

import styles from './CarouselImages.module.scss';

interface ICarouselImages {
    images: string[];
}
const CarouselImages: React.FC<ICarouselImages> = ({ images }) => {
    const [fancyboxRef] = useFancybox();
    const [mainSwiper, setMainSwiper] = useState<SwiperCore | null>(null);
    const [thumbsSwiper, setThumbsSwiper] = useState<SwiperCore | null>(null);
    const mainSlides = images.map((item, index) => {
        return (
            <SwiperSlide className="swiper-slide" key={index}>
                <a data-fancybox="carousel" href={item}>
                    <Image src={item} alt="restaurant-slide" fill={true} sizes="(max-width:768px)100vw, 50vw"
                    />
                </a>
            </SwiperSlide>
        );
    });
    const thumbSlides = images.map((item, index) => {
        return (
            <SwiperSlide className="swiper-slide" key={index}>
                    <Image src={item} alt="restaurant-slide" fill={true} sizes="(max-width:768px)100vw, 50vw"
                    />
            </SwiperSlide>
        );
    });
    return (
        <>
            <div className={styles['carousel-images']} ref={fancyboxRef}>
                <CarouselButton 
                className={styles['carousel-images__btn-prev']}
                direction="prev" 
                aria-label="Предыдущий слайд" 
                type="button"
                onClick={() => mainSwiper?.slidePrev()} 
                />
                <Swiper 
                    loop={true}
                    spaceBetween={10}
                    modules={[FreeMode, Thumbs]}
                    thumbs={{ swiper: thumbsSwiper }}
                    className="mySwiper2"
                    onSwiper={setMainSwiper}
                >
                    {mainSlides}
                </Swiper>
                <CarouselButton 
                className={styles["carousel-images__btn-next"]}
                direction="next"
                type="button"
                aria-label="Следующий слайд"
                onClick={() => mainSwiper?.slideNext()}
                />
            </div>
            <Swiper
                onSwiper={setThumbsSwiper}
                spaceBetween={5}
                slidesPerView={4}
                freeMode={true}
                loop={true}
                watchSlidesProgress={true}
                modules={[FreeMode, Thumbs]}
                className="mySwiper"
            >
                {thumbSlides}
            </Swiper>
        </>
    );
};
export default CarouselImages;
