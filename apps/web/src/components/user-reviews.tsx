"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/routing";

const faReviews = [
  "پیدا کردن گزینه‌های مناسب، با گفتن چیزی که لازم دارم، ساده‌تر می‌شود.",
  "مقایسهٔ قیمت‌ها کمک می‌کند پیشنهادها را کنار هم ببینم.",
  "دوست دارم جست‌وجو را با بودجه‌ام شروع کنم.",
  "دیدن منبع هر کالا برایم مهم است.",
  "گفت‌وگو کمک می‌کند انتخابم را دقیق‌تر کنم.",
  "فیلتر کردن بر اساس جنس، جست‌وجو را کوتاه‌تر می‌کند.",
  "دیدن چند فروشگاه در یک جا کاربردی است.",
  "پیشنهادهای مرتبط، مقایسه را آسان‌تر می‌کنند.",
  "می‌خواهم موجودی و قیمت تازه را یک‌جا ببینم.",
  "پرسیدن یک سؤال اضافه، نتیجه را به چیزی که می‌خواهم نزدیک می‌کند.",
  "برای خرید هدیه، محدود کردن انتخاب‌ها مفید است.",
  "دیدن گزینه‌های فارسی و انگلیسی کنار هم خوب است.",
  "کارت محصول باید قیمت و لینک فروشگاه را روشن نشان دهد.",
  "وقتی چند گزینه هم‌زمان نمایش داده شوند، انتخاب راحت‌تر است.",
  "جست‌وجو با توضیح کوتاه، شروع خوبی برای خرید است.",
  "پیدا کردن رنگ و اندازهٔ دلخواهم را ساده‌تر می‌خواهم.",
  "مقایسهٔ قیمت بازار، تصمیم‌گیری را آگاهانه‌تر می‌کند.",
  "نمایش تصویر واقعی کالا به انتخاب کمک می‌کند.",
  "پیشنهادها وقتی دقیق باشند، وقت کمتری می‌گیرند.",
  "یک فهرست کوتاه از انتخاب‌ها را به جست‌وجوی طولانی ترجیح می‌دهم.",
];

const enReviews = [
  "Starting with what I need makes product discovery easier.",
  "Comparing prices helps me weigh offers side by side.",
  "I like being able to start with my budget.",
  "Seeing where each product comes from matters to me.",
  "A conversation helps me narrow down my choice.",
  "Filtering by material makes searching quicker.",
  "Having several shops in one place is useful.",
  "Relevant suggestions make comparison easier.",
  "I want current availability and prices in one place.",
  "A follow-up question can make results more relevant.",
  "Narrowing options is useful when shopping for a gift.",
  "It is helpful to browse in Persian and English.",
  "A product card should clearly show its price and shop link.",
  "Seeing a few options together makes choosing easier.",
  "A short description is an easy way to start shopping.",
  "I would like to narrow results by colour and size.",
  "Market price comparisons can make decisions clearer.",
  "A product photo helps me decide.",
  "Relevant suggestions save time.",
  "I prefer a shortlist to a long search.",
];

const faNames = ["علی*****فر", "مریم****پور", "سارا****ی", "امیر*****نیا", "نگار****زاده", "رضا****ی", "نازنین***پور", "محمد****فر", "الهام****ی", "آرمان****نیا", "بهاره****ی", "پارسا****پور", "آوا****فر", "کیان****ی", "ترانه***زاده", "سامان****پور", "هستی****ی", "شایان***فر", "یلدا****نیا", "بردیا****ی"];
const enNames = ["Ali*****far", "Mariam****pour", "Sara****i", "Amir*****nia", "Negar****zadeh", "Reza****i", "Nazanin***pour", "Mohammad****far", "Elham****i", "Arman****nia", "Bahareh****i", "Parsa****pour", "Ava****far", "Kian****i", "Taraneh***zadeh", "Saman****pour", "Hasti****i", "Shayan***far", "Yalda****nia", "Bardia****i"];

export function UserReviews({ locale }: { locale: Locale }) {
  const isFa = locale === "fa";
  const reviews = isFa ? faReviews : enReviews;
  const names = isFa ? faNames : enNames;
  const [page, setPage] = useState(0);
  const pages = Math.ceil(reviews.length / 4);
  const visible = reviews.slice(page * 4, page * 4 + 4);
  return (
    <section className="section home-reviews" id="reviews" aria-labelledby="reviews-h">
      <div className="wrap">
        <header className="home-reviews__head">
          <div><p className="t-label">{isFa ? "بازخوردها" : "Feedback"}</p><h2 id="reviews-h">{isFa ? "نظرات کاربران" : "What shoppers look for"}</h2></div>
          <span className="home-reviews__demo">{isFa ? "نظرهای نمایشی با نام مستعار" : "Illustrative feedback with masked names"}</span>
        </header>
        <p className="home-reviews__notice">{isFa ? "این‌ها نمونهٔ نمایشی‌اند و از کاربران ثبت نشده‌اند." : "These are illustrative examples, not reviews submitted by users."}</p>
        <div className="home-reviews__carousel" aria-roledescription={isFa ? "اسلایدر" : "carousel"}>
          <div className="home-reviews__viewport">
            <ul key={page} className="home-reviews__grid" aria-label={isFa ? "نظرهای نمونه" : "Illustrative feedback"} aria-live="polite">
              {visible.map((review, index) => {
                const reviewIndex = page * 4 + index;
                return <li className="home-review" key={reviewIndex}>
                  <div className="home-review__meta"><span className="home-review__number">{String(reviewIndex + 1).padStart(2, "0")}</span><bdi>{names[reviewIndex]}</bdi><span className="home-review__sample">{isFa ? "نمونه" : "Sample"}</span></div>
                  <p>{review}</p>
                </li>;
              })}
            </ul>
          </div>
          <div className="home-reviews__controls">
            <button type="button" className="home-reviews__arrow" aria-label={isFa ? "چهار نظر قبلی" : "Previous four reviews"} disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>
              <span aria-hidden="true">{isFa ? "→" : "←"}</span>
            </button>
            <span className="home-reviews__count" aria-live="polite">{String(page + 1).padStart(2, "0")} / {String(pages).padStart(2, "0")}</span>
            <button type="button" className="home-reviews__arrow" aria-label={isFa ? "چهار نظر بعدی" : "Next four reviews"} disabled={page === pages - 1} onClick={() => setPage((value) => Math.min(pages - 1, value + 1))}>
              <span aria-hidden="true">{isFa ? "←" : "→"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
