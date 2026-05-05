"use client";
import React, {useState} from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Swiper as SwiperCore } from "swiper/types";
import { Pagination } from "swiper/modules";
import CarouselButton from "../buttons/carousel-button/carouselButton";
import "swiper/css";
import "swiper/css/pagination";

import styles from './CarouselCards.module.scss';

interface ICarouselCardsProps {
    cards: React.ReactNode[];
}
const CarouselCards: React.FC<ICarouselCardsProps> = ({ cards }) => {
    const [swiper, setSwiper] = useState<SwiperCore | null>(null);
    const slides = cards.map((item, index) => {
        return <SwiperSlide className={styles['carousel-cards__slide']} key={index}>{item}</SwiperSlide>;
    });

    return (
        <div className={styles['carousel-cards']}>
            <CarouselButton 
            className={styles['carousel-cards__btn-prev']} 
            direction="prev" 
            type="button" 
            aria-label="Предыдущий слайд" 
            onClick={() => swiper?.slidePrev()}
            />
                <Swiper
                    className={styles['carousel-cards__swiper']}
                    // className={styles.carousel}
                    spaceBetween={30}
                    breakpoints={{
                        0: {
                            slidesPerView: 1.2,
                        },
                        576: {
                            slidesPerView: 2,
                        },
                        940: {
                            slidesPerView: 2.5,
                        },
                        1280: {
                            slidesPerView: 3.5,
                        },
                        1660: {
                            slidesPerView: 4.5,
                        },
                        1920: {
                            slidesPerView: 5,
                        }
                    }}
                    loop={true}
                    navigation={true}
                    modules={[Pagination]}
                    onSwiper={setSwiper}
                >
                    {slides}
                </Swiper>
            <CarouselButton 
            className={styles['carousel-cards__btn-next']} 
            direction="next" 
            type="button" 
            aria-label="Следующий слайд" 
            onClick={() => swiper?.slideNext()}
            />
        </div>
    );
};

export default CarouselCards;
