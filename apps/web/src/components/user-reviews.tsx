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
  "دیدن چند گزینه کنار هم انتخاب را ساده‌تر می‌کند.",
  "کارت محصول باید قیمت و لینک فروشگاه را روشن نشان دهد.",
  "وقتی چند گزینه هم‌زمان نمایش داده شوند، انتخاب راحت‌تر است.",
  "جست‌وجو با توضیح کوتاه، شروع خوبی برای خرید است.",
  "پیدا کردن رنگ و اندازهٔ دلخواهم را ساده‌تر می‌خواهم.",
  "مقایسهٔ قیمت بازار، تصمیم‌گیری را آگاهانه‌تر می‌کند.",
  "نمایش تصویر واقعی کالا به انتخاب کمک می‌کند.",
  "پیشنهادها وقتی دقیق باشند، وقت کمتری می‌گیرند.",
  "یک فهرست کوتاه از انتخاب‌ها را به جست‌وجوی طولانی ترجیح می‌دهم.",
];

const names = ["علی*****فر", "مریم****پور", "سارا****ی", "امیر*****نیا", "نگار****زاده", "رضا****ی", "نازنین***پور", "محمد****فر", "الهام****ی", "آرمان****نیا", "بهاره****ی", "پارسا****پور", "آوا****فر", "کیان****ی", "ترانه***زاده", "سامان****پور", "هستی****ی", "شایان***فر", "یلدا****نیا", "بردیا****ی"];

export function UserReviews({ locale: _locale }: { locale: Locale }) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(faReviews.length / 4);
  const visible = faReviews.slice(page * 4, page * 4 + 4);
  return (
    <section className="section home-reviews" id="reviews" aria-labelledby="reviews-h">
      <div className="wrap">
        <header className="home-reviews__head">
          <div><p className="t-label">بازخوردها</p><h2 id="reviews-h">نظرات کاربران</h2></div>
          <span className="home-reviews__demo">نظرهای نمایشی با نام مستعار</span>
        </header>
        <p className="home-reviews__notice">این‌ها نمونهٔ نمایشی‌اند و از کاربران ثبت نشده‌اند.</p>
        <div className="home-reviews__carousel" aria-roledescription="اسلایدر">
          <div className="home-reviews__viewport">
            <ul key={page} className="home-reviews__grid" aria-label="نظرهای نمونه" aria-live="polite">
              {visible.map((review, index) => {
                const reviewIndex = page * 4 + index;
                return <li className="home-review" key={reviewIndex}>
                  <div className="home-review__meta"><span className="home-review__number">{String(reviewIndex + 1).padStart(2, "0")}</span><bdi>{names[reviewIndex]}</bdi><span className="home-review__sample">نمونه</span></div>
                  <p>{review}</p>
                </li>;
              })}
            </ul>
          </div>
          <div className="home-reviews__controls">
            <button type="button" className="home-reviews__arrow" aria-label="چهار نظر قبلی" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>
              <span aria-hidden="true">→</span>
            </button>
            <span className="home-reviews__count" aria-live="polite">{String(page + 1).padStart(2, "0")} / {String(pages).padStart(2, "0")}</span>
            <button type="button" className="home-reviews__arrow" aria-label="چهار نظر بعدی" disabled={page === pages - 1} onClick={() => setPage((value) => Math.min(pages - 1, value + 1))}>
              <span aria-hidden="true">←</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
