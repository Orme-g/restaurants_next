"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import TextField from "@mui/material/TextField";
import type { IRestaurantSearchResult } from "@/modules/restaurants/models/restaurant.types";
import styles from "./RestaurantSearchBar.module.scss";

const RestaurantSearchBar = () => {
    const [value, setValue] = useState<string>("");
    const [data, setData] = useState<IRestaurantSearchResult[] | null>(null);
    const [displayListState, setDisplayListState] = useState("hide");

    useEffect(() => {
        if (!value) {
            return;
        }

        const controller = new AbortController();
        fetch(`/api/restaurants/search-restaurant?input=${encodeURIComponent(value)}`, {
            signal: controller.signal,
        })
            .then((result) => result.json() as Promise<IRestaurantSearchResult[]>)
            .then((data) => setData(data))
            .catch((error) => {
                if (error instanceof DOMException && error.name === "AbortError") {
                    return;
                }
            });

        return () => controller.abort();
    }, [value]);

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const nextValue = e.target.value;
        setValue(nextValue);
        if (!nextValue) {
            setData(null);
        }
    }
    function handleFocus() {
        setDisplayListState("show");
    }
    function handleBlur() {
        setTimeout(() => {
            setDisplayListState("hide");
        }, 200);
    }
    let results;
    if (data) {
        if (data.length > 0) {
            results = data.map(({ name, _id }) => {
                return (
                    <Link
                        key={_id}
                        href={`restaurant/${_id}`}
                        className={styles["search-results__item"]}
                    >
                        {name}
                    </Link>
                );
            });
        } else {
            results = <li className={styles["search-results__item"]}>Ничего не найдено...</li>;
        }
    }

    return (
        <>
            <TextField
                value={value}
                fullWidth
                autoComplete="off"
                label="Найти ресторан..."
                sx={{
                    margin: "200px auto 0 auto",
                    backgroundColor: "#ffffffef",
                }}
                onChange={(e) => handleChange(e)}
                onFocus={handleFocus}
                onBlur={handleBlur}
            />
            <ul className={`${styles["search-results__list"]} ${styles[displayListState]}`}>
                {results}
            </ul>
        </>
    );
};
export default RestaurantSearchBar;
