# SEO Prompt: on-page SEO for ProperSums (https://propersums.co.uk)

Read AGENTS.md, PRODUCT.md and DESIGN.md first. Use $humanizer for page text and $impeccable for any UI change. Run `git status` first: latest `main`, clean tree (this prompt file, if untracked, is the only exception). Otherwise stop and tell me.

This prompt is my permission to change H1s, titles, meta descriptions and to ADD page text, for this task only. URLs, formulas, presets, reference tables, existing FAQs and audit fixes must not change. Do not create new pages. Keep ADS_ENABLED = false.

## A. Home page
Main keyword: **unit converter UK**
Supporting: free online converter, unit converter, weight converter, kitchen converter, uk weight conversion, online calculator
- Title: Unit Converter UK: Free Online Calculators | ProperSums
- H1: Free Unit Converter and Calculators for the UK
- Meta: Free UK unit converters for weight, cooking, length, dates, storage and more. Instant results, clear formulas and reference tables, no sign-up.
- Add 800 to 1,200 words about the site below the search and tool cards, so tools stay at the top. Use H2/H3: what you can convert, popular converters, how results are calculated and rounded, UK and US units (pints, gallons, stone), privacy, and a short FAQ (5 questions).
- Link naturally to every category hub and the main converters. Every claim must be true of the site: no invented users, ratings, accuracy guarantees or experts.

## B. Every converter page
The table below comes from my site plan. For each page:
- Use the H1 exactly as given.
- Title: built around the primary keyword, natural English, about 60 characters. Base pattern "{Primary keyword} - Free Online Converter"; shorten it or use "Calculator" where that fits better. Every title unique.
- Meta description: about 150 characters, includes the primary keyword naturally, unique, promises only what the page does.
- Intro sentence or first guide paragraph uses the primary keyword once.
- Cover the secondary keywords across H2/H3, text or new FAQs where they read naturally. No keyword lists, no stuffing, no repeated near-duplicate questions.
- Fix odd forms in visible text: "ltr kg" as "ltr to kg", "mpg.to kml" as "mpg to kml". Do not use the Spanish forms "fahrenheit a kelvin" or "megabytes a bytes"; use "to".
- If an H1 or keyword promises a feature the page does not have, keep the old H1 for that page and report it.
- Exception: /date-time/exam-extra-time-calculator/ keeps the H1 "Extra Time Calculator for Exams" (it does not add times); primary keyword "extra time calculator".

## C. Technical on-page SEO (all pages, including hubs and legal pages)
- One H1, logical H2/H3 order.
- Unique title, meta description and self-referencing canonical on https://propersums.co.uk.
- Open Graph: og:title, og:description, og:type, og:url, og:site_name, og:locale en_GB (already present, check them), plus og:image (absolute URL), og:image:width 1200, og:image:height 630, og:image:alt.
- Twitter: twitter:card summary_large_image, twitter:title, twitter:description, twitter:image.
- Create public/og.png (1200×630, ProperSums branding, readable at small size).
- Category hubs: unique title, meta and 80 to 150 words each.
- Home: WebSite and Organization structured data. Converters keep WebPage, WebApplication, BreadcrumbList. No FAQPage, HowTo or ratings.
- Internal links with descriptive anchor text; related tools from the same category first.
- 404 is noindex and stays out of the sitemap. Check sitemap.xml and robots.txt.

## D. Testing and report
- Update tests that expect old H1s or titles; do not weaken other checks.
- Add an automated check over the built HTML: unique title and description, one H1, canonical, OG and Twitter tags present.
- Run npm test, npm run build, npx astro check, npm run verify.
- Save "SEO Report.md": for each URL old and new H1, title and meta (with character counts), secondary keywords used and skipped with reason, home page word count, and anything unresolved.
- Do not commit or push.

## E. Page keywords (URL, H1, primary, secondary)

### /weight-mass/litres-to-kg/
- H1: Litres to KG Converter
- Primary: ltr kg
- Secondary: liter in kilogram; liter to kilograms; liters kilograms; l kg; liters to kilograms; liters and kilograms

### /weight-mass/pounds-to-stone/
- H1: Pounds (lbs) to Stone Converter
- Primary: lbs to stones
- Secondary: 100lbs in stone; pounds in stone; conversion lbs to stones; 100pounds in stone; 130 pounds in stone; 100 lb in stone

### /weight-mass/kg-to-stone-and-pounds/
- H1: KG to Stone and Pounds Calculator
- Primary: calculator kg to stones and pounds
- Secondary: 280lb in stone; 280 lbs in stone; lbs to stone uk; 260 pounds to stone; stones and pounds to kilos calculator; 100lb in stone and pounds

### /weight-mass/stones-to-kg/
- H1: Stone to KG Converter
- Primary: stones to kilograms conversion
- Secondary: weight calculator stone to kg; stone to kilo; stone to kgs calculator; conversion st to kg; stones to kg conversion; convert stone to kg

### /weight-mass/ounces-to-grams/
- H1: Ounces to Grams Converter
- Primary: how many oz in grams
- Secondary: 28oz to g; ounce to g converter; 5 ounce to grams; 1 oz to gram; conversion ounce to grams; ounce to gram

### /weight-mass/kg-to-lb/
- H1: KG to Pounds (lbs) Converter
- Primary: 0.2kg to lb
- Secondary: calculator from kg to lbs; weight converter kg to lbs calculator; calculator kilos to pounds; kgs to lbs calculator; how many kg to lbs; kilos to lbs calculator

### /kitchen-cooking/grams-to-ml/
- H1: Grams to ML Converter
- Primary: g into ml
- Secondary: grams vs ml; grams to ml; gram vs ml; convert grams to milliliters; conversion from grams to ml; conversion grams to ml

### /kitchen-cooking/pints-to-litres/
- H1: Pints to Litres Converter
- Primary: pints to liters
- Secondary: pints to litres conversion; pints to litres; conversion pints to litres; pints to litres converter; pint to litre conversion; pint to liters

### /temperature/fahrenheit-to-kelvin/
- H1: Fahrenheit to Kelvin Converter
- Primary: fahrenheit a kelvin
- Secondary: 0 f to kelvin; fahrenheit in kelvin; conversion fahrenheit kelvin; 1 fahrenheit to kelvin; f to kelvin; fahrenheit to k

### /length-height/height-converter/
- H1: Height Converter (cm to Feet and Inches)
- Primary: height cm
- Secondary: convert of height; height converter; conversion height; height into inches; height in centimetres; height to centimeters

### /length-height/linear-feet/
- H1: Linear Feet Calculator
- Primary: how to figure out linear feet
- Secondary: how to figure linear ft; how to figure linear feet; how to measure linear foot; how to measure linear feet; feet to linear feet; figuring out linear feet

### /maths-geometry/square-inches-calculator/
- H1: Square Inches Calculator
- Primary: figure out square inches
- Secondary: how do i calculate square inches; how to calculate square inches; calculate square inches; calculator square inches; figuring out square inches; how do you calculate square inches

### /date-time/half-birthday-calculator/
- H1: Half Birthday Calculator
- Primary: calculate half birthdays
- Secondary: half birthday calculator; when is my half birthday; how many days is half a year

### /date-time/days-until/
- H1: How Many Days Until Calculator
- Primary: how many days until
- Secondary: how many days is it until; how long till 12am; how many days until christmas; days until new year

### /kitchen-cooking/ounces-to-ml/
- H1: Ounces (oz) to ML Converter
- Primary: converter ounces to ml
- Secondary: ounces to ml; oz ounce to ml; oz to milliliter; ounces conversion to ml; convert ounces to ml; 120oz to ml

### /kitchen-cooking/grams-to-cups/
- H1: Grams to Cups Converter
- Primary: gram to cups calculator
- Secondary: grams to cups; converter grams to cups; g to cup; convert g to cups; convert grams to cups calculator; converter for grams to cups

### /kitchen-cooking/ml-to-cups/
- H1: Millilitres (ml) to Cups Converter
- Primary: mls to cup
- Secondary: 80 ml to cups; 80 ml in cups

### /maths-geometry/degrees-to-radians/
- H1: Degrees to Radians Converter
- Primary: deg to rad
- Secondary: convert degree to radians calculator; deg to rad converter; degrees into radians calculator; degrees to radians formula; equation for degrees to radians; 10 deg to rad

### /electrical/amps-to-watts/
- H1: Amps to Watts Calculator
- Primary: ampere in watt
- Secondary: convert amp to watts calculator; amps to wattage; ampere into watt; amps in watts; convert from amp to watt; amperage to watts

### /digital-storage/bytes-to-mb/
- H1: Bytes to Megabytes Converter
- Primary: bytes to mbs
- Secondary: bytes into mb; byte to mbyte; bytes to megabytes; byte to mb; bytes in megabyte; byte to megabyte

### /digital-storage/mb-to-bytes/
- H1: Megabytes to Bytes Converter
- Primary: megabytes a bytes
- Secondary: megabytes in bytes; mb to byte; megabyte in bytes; mb to bytes; megabyte to bytes; mbs to bytes

### /digital-storage/gigabytes-to-terabytes/
- H1: Gigabytes to Terabytes Converter
- Primary: gigabytes in terabytes
- Secondary: gb to terabytes; gigabytes to terabytes converter; gigabytes to terabytes conversion; gigabytes to terabytes; gig to tb converter; gigabytes calculator

### /motoring/mpg-to-km-per-litre/
- H1: MPG to KM/L Converter
- Primary: mpg.to kml
- Secondary: mpg to kml; mpg kml; mpg to km l; mpg in kml; mpg to kmpl; miles per gallon to kilometers per liter calculator

### /speed-pressure/knots-to-mph/
- H1: Knots to MPH Converter
- Primary: conversion from knots to miles per hour
- Secondary: convert knots to miles per hour mph; knots to mph; kts to mph; 50 kts to mph; knots per hour to mph; conversion for knots to mph

### /kitchen-cooking/freezing-time-calculator/
- H1: Water Freezing Time Calculator
- Primary: how long does it take water to freeze calculator
- Secondary: how long does it take for water to freeze; how long does it take for water freeze; freezing time; how long will it take for water to freeze; how long does water take to freeze in a freezer; how long does it take to freeze water

### /maths-geometry/patio-slope-calculator/
- H1: Patio Slope Calculator
- Primary: patio pitch calculator
- Secondary: paver patio slope calculator; patio slope calculator; patio fall calculator; patio slope; concrete slab slope calculator; concrete slope calculator

### /date-time/exam-extra-time-calculator/
- H1: Add Time / Extra Time Calculator
- Primary: extra time calculator
- Secondary: extra time exam calculator; 25 extra time calculator; extra time calculator for exams; exam calculator extra time

### /date-time/what-year-was-i-born/
- H1: What Year Was I Born Calculator
- Primary: what year would you be born to be 18
- Secondary: what year born; what year was i born if i was 16 calculator; if i'm 18 what year was i born; what year was i born; what year was i born if im 19; if i m 19 what year was i born

### /date-time/hebrew-calendar-converter/
- H1: Hebrew Calendar Converter
- Primary: convert hebrew calendar
- Secondary: convert dates to hebrew calendar; hebrew year converter; jewish calendar converter; hebrew years converter; hebrew converter; hebrew calendar converter

