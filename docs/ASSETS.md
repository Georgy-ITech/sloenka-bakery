# Материалы концепции

Актуальная версия — v0.3: все показанные фото и кадровые последовательности заменены реальной съёмкой. Источники, авторы, лицензия и назначения приведены в REVISION-03.md. Файлы: concept/assets/intro/, tear/, tear-mobile/, hero-real.webp, process-real.webp, croissant-real.webp, breakfast-real.webp. Следующие записи о генерации относятся к отклонённой версии 0.1 и оставлены как история происхождения, не как описание текущей страницы.

Обновление v0.2: словесный знак «Слоёнка» — concept/assets/logo.svg и logo-light.svg. В основе лицензированная Yeseva One, контуры с оптическими интервалами и авторскими акцентами ё; никакой растровой генерации логотипа. Исходная гарнитура и OFL: concept/fonts/YesevaOne-Regular.ttf и YesevaOne-OFL.txt. Источник: https://github.com/google/fonts/tree/main/ofl/yesevaone. Скрипт воспроизведения: scripts/build_wordmark.py. Favicon — отдельный кодовый знак «с» с двумя акцентами. Ниже сохранены исходные промпты фотографий версии 0.1; они не переименовывались задним числом.

03.12.2026. Все три фото созданы встроенным инструментом imagegen для вымышленного бренда; CLI/API fallback не использовались. Это не фотографии действующей пекарни и не лицензированные доказательства реального производства. Для концепта пользователь разрешил создание материалов.
PNG-оригиналы: assets/originals/. Локальные WebP-копии: concept/assets/. Изменена только кодировка (quality 88), без ретуши, дорисовки и увеличения разрешения.

## croissant

Оригинал: assets/originals/croissant.png, 1672×941. WebP: concept/assets/croissant.webp, 210446 bytes.
Исходник imagegen: exec-63e609dd-2086-49ea-b951-c513549422d6.png.
Полный промпт:

> Use case: photorealistic-natural. Asset type: original photographic hero asset for an imaginary Russian neighborhood bakery's editorial website, landscape 16:9 composition, as high resolution as supported. Create a very tactile professional gastronomic magazine photograph, not a website mockup. A large freshly baked golden croissant occupies the center-right of a dark walnut table on a sheet of wrinkled ivory baking paper, delicately broken tip exposing irregular real laminated layers. Two other croissants partially outside the upper-right frame, a small pat of butter on a plain ceramic saucer in far upper background, fine naturally scattered crumbs. Low raking early morning window light from upper left, rich deep shadows, subtle warm film color, photographic realism, no artificial fog. Macro detail but enough table visible for graphic composition. Left third is dark quiet empty tabletop for white website copy; bottom 25 percent has dark table and paper allowing a large overlaid wordmark to remain readable. Restrained art direction, 50mm editorial food photography, warm whites, amber pastry, dark cocoa wood. Absolutely no text, no letters, no watermark, no frame, no fake interface, no collage. Not overly rustic, no props overload, no flowers, no hands.

## process

Оригинал: assets/originals/process.png, 1122×1402. WebP: concept/assets/process.webp, 162620 bytes.
Исходник imagegen: exec-ce909355-da75-4ea4-a270-950a1539e826.png.
Полный промпт:

> Use case: photorealistic-natural. Asset type: original vertical 4:5 editorial photograph for imaginary Russian bakery SKLADKA. Close-up of a baker's two anatomically correct hands rolling one triangle of raw laminated dough into a croissant on a meticulously clean pale stone worktop. Two forearms enter from upper edge, plain white linen apron barely visible, no face, no jewellery. Soft natural morning light from left, restrained warm color grade, cream dough showing actual thin buttery layers, only a light dust of flour on a clean professional surface. Tactile gastronomic magazine photograph, candid precision, beautifully simple framing, macro food textures, genuine photographic realism. No text, no watermark, no gloves, no finished croissants, no busy props. Full single photo, not collage.

## breakfast

Оригинал: assets/originals/breakfast.png, 1122×1402. WebP: concept/assets/breakfast.webp, 240182 bytes.
Исходник imagegen: exec-5209e8ba-dd6d-4c81-8b3a-a110ab8fac2a.png.
Полный промпт:

> Use case: photorealistic-natural. Asset type: original vertical 4:5 editorial food photo for an imaginary neighborhood bakery's menu. A breakfast tartine of thick toasted sourdough topped with softly folded scrambled eggs and a little butter, served on an understated warm white ceramic plate on a pale warm grey stone table. A split round sourdough loaf is in the upper background partly out of frame; black coffee in small plain dark ceramic cup half visible at far top. Soft natural morning light, minimalist high-end food magazine composition, irregular sourdough crumb, authentic appetizing texture, very restrained garnish, warm neutral color. Photographic realism, refined everyday breakfast rather than fine dining. No words, no logo, no collage, no fake interface, no avocado, no flowers.

## Шрифты

Локальные Onest 400/600 и Spectral 500, латиница и кириллица. Onest — спокойный интерфейс и массивное имя; Spectral — журнальные заголовки с кириллицей. Источники файлов: существующие локальные проекты faktura-kuhni и kedr-dom (не копировались код/композиция). Лицензии OFL загружены из официального google/fonts и сохранены в concept/fonts/Onest-OFL.txt и Spectral-OFL.txt.
https://github.com/google/fonts/tree/main/ofl/onest
https://github.com/google/fonts/tree/main/ofl/spectral

## Ограничения

Изображения просмотрены в выводе генератора и в браузерной композиции. Это статичные изображения; покадровой последовательности пока нет. Hero-оригинал не достигает 2880–3200 px для Retina desktop; разрешение финального hero предстоит решить до выпуска.
