# Generate AI Video

Turn ideas into narrated 3D explainer shorts with AI coding assistants, Remotion and Three.js. Features one-command setup, Persian and multilingual captions, optional Google TTS, and consistent voice profiles for every channel.

**Maintained by amirho3einai.** [راهنمای فارسی](#نسخه-شخصی-amirho3einai) · [Code and media rights](RIGHTS.md) · [Third-party notices](THIRD_PARTY_NOTICES.md)

AI assistants write and orchestrate the scenes; Remotion and Three.js render them locally. This project does not call an image or video generation model. Google narration is optional and requires your own API key and available quota.

## Quick start

Open the folder containing this README in Codex, Claude Code or Gemini CLI. On Windows, run:

```powershell
.\install-local-skill.ps1
```

On a machine with Node.js 20+ installed:

```sh
node scripts/init-workspace.mjs all --engine ./engine --work .
```

Then ask your coding assistant to make a short. Choose the visual style and language, approve the script, and upload your narration or choose a persistent Google voice for your channel.

Sample narration/media are deliberately excluded from the repository. Existing sample scenes need authorized replacement audio and timing review. Generate the local sound kit from engine/ with `node scripts/sfx.mjs`. See RIGHTS.md before redistribution; no repository-wide open-source license has been established.

## Validation

```sh
node --test scripts/setup.test.mjs engine/scripts/voice.test.mjs
node scripts/check-tools.mjs --engine ./engine --work .
```

From engine/: `npm run typecheck`. Provider tests use simulated responses; live Google narration requires account access and a key. A clean-machine installation is not yet verified.

---

## نسخه شخصی amirho3einai

برند و پیج کاری: **amirho3einai** • گیت‌هاب: **[stanly](https://github.com/stanly)**

ابزار ساخت کلیپ‌های سه‌بعدی با برند **amirho3einai**، همراه با راهنمای **Codex**، **Claude Code** و **Gemini**.

### استفاده با Codex و Claude Code

پوشه‌ای را باز کنید که همین `README.md`، فایل `AGENTS.md` و فایل `CLAUDE.md` در آن قرار دارند؛ سپس مثلاً بنویسید:

```text
طبق راهنمای پروژه، برای برند amirho3einai یک کلیپ فارسی بساز.
از نصب‌کنندهٔ کامل استفاده کن و پیش از شروع تولید، آماده بودن ابزارها را بررسی کن.
```

Codex راهنمای `AGENTS.md` را می‌خواند و Claude Code از `CLAUDE.md` به همان راهنما هدایت می‌شود. این فایل‌ها دستورالعمل هستند؛ راه‌اندازی موتور و ابزارهای رندر همچنان لازم است. نام Gemini در راهنماهای اصلی به معنی نیاز به اجرای آن برای این دو ابزار نیست.

**نصب کامل:** نصب‌کننده پیش‌نیازها، مرورگر رندر و هر دو مدل گفتار انگلیسی و چندزبانه را در زمان نصب آماده و بررسی می‌کند. انتخاب صدای گوگل نیز به‌صورت پروفایل جدا برای هر کانال ذخیره می‌شود.

---

<div align="center">

# 🎬 amirho3einai کلیپس (amirho3einai-clips)

**ساخت خودکار شورت‌ ویدیوهای عمودی ۹:۱۶ سه‌بعدی از صفر تا صد در Gemini CLI، Antigravity و Gemini Web**
*مبتنی بر Remotion و React Three Fiber (Three.js) — تمام فریم‌ها با کد رندر می‌شوند.*

[![GitHub](https://img.shields.io/badge/GitHub-stanly-181717?style=for-the-badge&logo=github)](https://github.com/stanly)
[![Remotion](https://img.shields.io/badge/Remotion-4.0-0B84F3?style=for-the-badge&logo=react&logoColor=white)](https://www.remotion.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.186-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)

</div>

---

## ✨ معرفی

**amirho3einai-clips** یک ابزار ساخت کلیپ با برند **amirho3einai** است که می‌تواند ویدیوهای کوتاه توضیحی عمودی با کیفیت **1080×1920 (۹:۱۶)** را از روی یک موضوع یا فایل صدای شما بسازد — **بدون اینکه هیچ مدل هوش مصنوعی تولید تصویر یا ویدیو فراخوانی شود**.

تمام صحنه‌ها، کاراکترها، آبجکت‌ها، حرکت دوربین، نورپردازی، افکت‌های صوتی و زیرنویسِ هماهنگ با کلمه، مستقیماً در کد با **Remotion**، **Three.js** و **React Three Fiber** ساخته و رندر می‌شوند.

### دو سبک بصری قابل انتخاب
1. **سه‌بعدی کارتونی (`Normal 3D`):** کاراکترهای استیکمن سه‌بعدی، سایه‌زنی کارتونی (`Toon Shading`) با خطوط دور مشکی، تغییر حالت چهره و محیط‌ها و آبجکت‌های آماده.
2. **شبه‌واقعی (`Semi-Realistic PBR`):** دنیای سه‌بعدی با مقیاس واقعی، بافت‌های PBR، نور آسمان، سایه نرم، Ambient Occlusion و Bloom — مناسب نمایش ماشین‌آلات، سازه‌ها و فضاهای فنی (بدون کاراکتر).

---

## 🚀 پیش‌نیازها

* **Node.js نسخه ۲۰ یا بالاتر** (به همراه `npm`)
* **حدود ۱.۵ گیگابایت فضای خالی** برای راه‌اندازی اولیه (به علاوه حدود ۱ گیگابایت فضای موقت هنگام رندر)
* **Gemini CLI** یا محیط ایجنتی که از `SKILL.md` و اکستنشن‌های Gemini پشتیبانی کند

> **نکته:** نیازی به نصب جداگانه Python یا FFmpeg نیست؛ موتور Remotion به‌صورت خودکار FFmpeg و مرورگر بدون رابط کاربری (Headless Chrome) خود را نصب می‌کند.

---

## 📦 نصب و راه‌اندازی

### باز کردن نسخه محلی

پوشه پروژه را در Codex، Claude Code یا Gemini CLI باز کنید. راهنماهای هر ابزار در ریشه پروژه قرار دارند. هنوز نشانی مخزن منتشرشده‌ای برای این نسخه تنظیم نشده است.

### راه‌اندازی موتور رندر روی سیستم

در ویندوز، از ریشهٔ پروژه اجرا کنید (نصب وابستگی‌ها و ثبت اسکیل Codex و Claude در یک مرحله):

~~~powershell
.\install-local-skill.ps1
~~~

نصب‌کننده در صورت نیاز Node.js را با winget نصب می‌کند؛ سپس npm ci، مرورگر Remotion، FFmpeg همراه موتور و دو مدل Whisper را آماده می‌کند و تست اجرای مرورگر و گفتار می‌گیرد. به چند گیگابایت فضا و اینترنت نیاز است. موفقیت فقط پس از پایان بررسی‌ها اعلام می‌شود؛ فایل‌های کاربر و پروفایل صدا حفظ می‌شوند.

برای نصب فقط موتور، روی هر سیستم دارای Node 20+:

~~~sh
node scripts/init-workspace.mjs all --engine ./engine --work .
node scripts/check-tools.mjs --engine ./engine --work .
~~~

بدون --engine، محل پیش‌فرض ~/amirho3einai-clips/.engine است؛ برای ساخت و بررسی همیشه از همان محل نصب‌شده استفاده کنید. نصب کامل، فایل‌های موجود ورک‌اسپیس را جایگزین نمی‌کند. بارگذاری صرف پوشه در چت یا افزودن پوشه به Gemini به‌تنهایی دانلود ابزارها را اجرا نمی‌کند؛ فرمان نصب بالا را یک‌بار اجرا کنید.

### انتخاب و ثابت نگه داشتن صدا

پلاگین می‌پرسد «فایل صدا می‌دهی یا با گوگل بسازم؟». در حالت خودکار، مرد/زن و لحن را می‌پرسد، سه گوینده با شخصیت متفاوت پیشنهاد می‌دهد و برای انتخاب به شنیدن نمونه کمک می‌کند. پیشنهادها با شناسهٔ کانال متفاوت‌اند؛ صدای نهایی و مدل و لحن در engine/.voice-profiles ذخیره می‌شوند و در کلیپ‌های بعد همان کانال ثابت می‌مانند. صدای کاملاً منحصربه‌فرد بین تمام کاربران یا اجرای صددرصد یکسان تضمین نمی‌شود.

[Google Flash TTS](https://ai.google.dev/gemini-api/docs/pricing#gemini-2.5-flash-preview-tts) سهمیهٔ رایگان محدود دارد. دسترسی به کشور، حساب و سهمیه وابسته است. کلید را در Google AI Studio بسازید و به‌صورت محلی در متغیر محیطی GEMINI_API_KEY قرار دهید؛ آن را در چت یا فایل پروفایل ننویسید. در حالت خودکار متن تأییدشده به گوگل فرستاده می‌شود. هیچ جایگزین پولی یا تغییر خودکار گوینده در خطا انجام نمی‌شود.

فرمان‌ها از پوشهٔ engine اجرا می‌شوند:

~~~sh
npm run voice -- recommend --profile my-channel --gender female
npm run voice -- configure --profile my-channel --mode google --gender female --voice Aoede --lang fa
npm run voice -- preview --profile my-channel --voice Kore --text-file preview.txt --out out/kore-preview.wav
npm run voice -- generate --profile my-channel --text-file approved-script.txt --out public/my-video/voice.wav
~~~

نمونهٔ preview پروفایل را تغییر نمی‌دهد. برای نهایی کردن انتخاب متفاوت یا تغییر عمدی بعدی، configure را با --replace اجرا کنید. راهنمای کامل در skills/amirho3einai-clips/references/voice.md است.

---

## 🎯 روش استفاده

پس از نصب، در چت Gemini CLI یا Antigravity کافیست یکی از این جملات را بنویسید:

* `"یه شورت ویدیو بساز"` / `"یه کلیپ بساز"`
* `"make a short"` / `"make a clip"` / `"amirho3einai-clips"`
* یا **فایل صدای (Voiceover) خودتان را بفرستید** و بخواهید ویدیویش را بسازد.

### مراحل تولید ویدیو در اسکیل

| مرحله | چه اتفاقی می‌افتد؟ |
| :--- | :--- |
| **۰. سبک و زبان** | انتخاب بین **۱) Normal 3D** یا **۲) Semi-Realistic** و انتخاب زبان سناریو و زیرنویس (پیش‌فرض فارسی در صورت مکالمه فارسی). |
| **۱. موضوع** | پیشنهاد ۳ موضوع تازه (با بررسی `data/made-topics.json` برای جلوگیری از تکرار) یا نوشتن موضوع دلخواه شما. |
| **۲. سناریو** | نوشتن متن حدود ۱۶۵ کلمه‌ای (~۵۰ ثانیه)، لحن دوم‌شخص، چرخش داستانی در ۷۰ تا ۸۵٪ ویدیو و پایان لوپ‌پذیر. |
| **۳. صدا** | انتخاب فایل خودتان یا تولید خودکار با گوگل؛ انتخاب زن/مرد، شنیدن نمونه و ذخیرهٔ گویندهٔ ثابت هر کانال. |
| **۳ب. دارایی‌ها (Assets)** | لیست کردن تمام مکان‌ها، آبجکت‌ها و کاراکترهای مورد نیاز و ساخت موارد جدید داخل `engine/src/kit/`. |
| **۴. ساخت صحنه‌ها** | استخراج تایمینگ دقیق کلمات با Whisper، طراحی استوری‌بورد، کدنویسی صحنه‌های TSX و ساخت شیت پیش‌نمایش. |
| **۵. رندر** | خروجی گرفتن با ابعاد **1080×1920 و ۳۰ فریم‌برثانیه** با Remotion (`npx remotion render`) و بررسی کیفیت خروجی. |
| **۶. تحویل** | ارائه مسیر فایل MP4 نهایی و ثبت موضوع در `scripts/topics.mjs`. |

> **استفاده در Gemini Web (بدون دسترسی به ترمینال):** در محیط وب، اسکیل شما را از مرحله ۰ تا ۴ب راهنمایی می‌کند و فایل‌های آماده TSX (`Short.tsx`، `parts/partN.tsx`، `Root.tsx`) را تحویل می‌دهد تا در مسیر `~/amirho3einai-clips/.engine/src/shorts/<slug>/` قرار دهید و روی سیستم خود رندر بگیرید.

---

## 📂 ساختار مخزن

```text
amirho3einai-clips/
├── gemini-extension.json       # فایل معرفی اکستنشن Gemini CLI
├── GEMINI.md                   # فایل ورودی کانتکست اکستنشن
├── skills/amirho3einai-clips/     # تعریف اسکیل (SKILL.md) و راهنماهای هر مرحله
├── scripts/                    # اسکریپت‌های بررسی ابزار، ساخت ورک‌اسپیس و ثبت موضوعات
├── data/                       # فایل JSON تاریخچه موضوعات ساخته‌شده
└── engine/                     # موتور سه‌بعدی Remotion + React Three Fiber
    ├── src/kit/                # کامپوننت‌های آماده کاراکتر، مکان‌ها، آبجکت‌ها، دوربین، زیرنویس و افکت‌ها
    ├── src/shorts/             # نمونه‌ها و پروژه‌های شورت‌ ویدیوها
    ├── scripts/                # اسکریپت‌های Whisper، میکس صدا، مسترینگ و Contact Sheet
    └── public/sfx/             # افکت‌های صوتی و موزیک پس‌زمینه آماده
```

---

<div align="center">
برند: <strong>amirho3einai</strong> • <a href="https://github.com/stanly">GitHub: stanly</a>
</div>
