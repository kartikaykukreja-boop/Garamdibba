# Tracking setup (Google Tag Manager, GA4, Google Ads)

The website now sends three events to the GTM data layer. Container: `GTM-TGC3CS7R`.
Nothing reaches GA4 or Google Ads until the steps below are done in those accounts.

| Event | When | Details sent |
| --- | --- | --- |
| `whatsapp_click` | Any WhatsApp button | `page_path`, `button_text`; on plan buttons also `meal`, `plan`, `value`, `currency` (INR) |
| `phone_call_click` | Any phone number link | `page_path`, `button_text` |
| `plan_view` | A plan card is half visible on /meal-plans or /dinner | `page_path`, `meal`, `plan` |

## 1. In GTM

1. Variables > New > Data Layer Variable. Make one each for `page_path`, `button_text`, `meal`, `plan`, `value`, `currency`.
2. Triggers > New > Custom Event. Make one each for `whatsapp_click`, `phone_call_click`, `plan_view`.
3. Tags > New > GA4 Event. Make one per trigger, use the same event name, and add the variables as parameters.
4. Check in Preview that one click sends one event, then Submit.

## 2. In GA4

1. Admin > Custom definitions: add `meal`, `plan` and `button_text` as event-scoped dimensions.
2. Admin > Events: mark `whatsapp_click` and `phone_call_click` as key events.

## 3. In Google Ads

1. Link the GA4 property, then import `whatsapp_click` and `phone_call_click` as conversions.
2. Use one source per conversion, so a click is not counted twice.

`value` is the plan's total price. It is what the visitor showed interest in, not a paid order.
