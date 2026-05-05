import React from "react";
import Link from "next/link";
import { Rating } from "@mui/material";
import styles from "./LongCard.module.scss";

interface ILongCardProps {
    id?: string;
    image: string;
    href?: string;
    header?: React.ReactNode;
    content?: React.ReactNode;
    title?: string;
    date?: string;
    text?: string;
    rating?: number;
}

const LongCard: React.FC<ILongCardProps> = ({
    id,
    image,
    href,
    header,
    content,
    title,
    date,
    text,
    rating,
}) => {
    const card = (
        <>
            <div className={styles["long-card"]}>
                <div className={styles["long-card__image"]}>
                    <img src={image} alt="card-image" />
                </div>
                <div className={styles["long-card__content"]}>
                    {header ?? (
                        <div className={styles["long-card__header"]}>
                            <div className={styles["long-card__title"]}>{title}</div>
                            <div className={styles["long-card__date"]}>{date}</div>
                        </div>
                    )}
                    {content ?? <div className={styles["long-card__text"]}>{text}</div>}
                    {rating ? (
                        <div className={styles["long-card__footer"]}>
                            <div className={styles["long-card__rating"]}>
                                <Rating value={rating} precision={0.5} readOnly />
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>
        </>
    );

    return <Link href={href ?? `/doner-articles/${id}`}>{card}</Link>;
};

export default LongCard;
