# وب سلورا

صفحهٔ بازاریابی و پوسته‌های برنامه. سرور Next.js است و خروجی ایستا (`output: 'export'`) ندارد، چون نشست و جریان پاسخ بعداً به سرور نیاز دارند.

## اجرا

Node باید ۲۲ یا جدیدتر باشد. پوستهٔ پیش‌فرض این ماشین ۲۰ است.

```bash
source ~/.nvm/nvm.sh
nvm use 22
npm install
npm run dev
```

خانهٔ انگلیسی: [http://localhost:3000/en](http://localhost:3000/en)

خانهٔ فارسی: [http://localhost:3000/fa](http://localhost:3000/fa)

`npm run build` و `npm run typecheck` و `npm run lint` هم هستند. تصویر داکر همین پوشه را روی درگاه ۳۰۰۰، با کاربر غیرریشه، می‌سازد و اجرا می‌کند. `docker-compose.yml` را این پوشه عوض نمی‌کند.

## دروازه

نشانی‌ای که مهارت بررسی کرد: `http://localhost:3000/en`.

```
GATE: ERROR (consistency.mjs could not walk 1440, 390)
```

رندرر کروم وسط بررسی از بین رفت. مهارت گفت همان بررسی دوباره اجرا نشود.

## رنگ

پالت `cool-grey-cobalt` پیشنهاد اولین معاملهٔ مهارت است. بنیان‌گذار آن را تأیید نکرده است. بنفش و یاسی در رنگ‌های خود صفحه نیست. جزئیات در `docs/product/design-direction.md`.
