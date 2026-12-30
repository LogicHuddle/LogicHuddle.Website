# Visitor numbers

The site uses Google Analytics. The code is `src/scripts/analytics.ts`. It runs only on logichuddle.com, so test copies and local builds are never counted.

## Turn it on

1. In Google Analytics open **Admin**, then **Data streams**, then **Add stream**, then **Web**. Use `logichuddle.com`.
2. Put the measurement ID (it starts with `G-`) in `analyticsId` in `src/data/site.ts`. It is not a secret. While it is empty nothing is counted.
3. In that stream's **Enhanced measurement** settings, turn off **Form interactions**. We count the contact form ourselves.
4. In **Admin**, under **Custom definitions**, add these, all with the scope **Event**. Google only keeps the details from then on.
   - Dimensions: `section`, `button`, `method`, `step`
   - Metric: `seconds`, measured in seconds
5. In **Admin**, under **Events**, mark `contact_click` and `generate_lead` as key events once they show up.
6. In **Admin**, under **Product links**, link Search Console.

## What is counted

| Event | When | Details |
|---|---|---|
| `page_view` | A page opens | Added by Google |
| `section_time` | A part of the page was on screen for 2 seconds or more | `section`, `seconds` |
| `contact_click` | A link to the contact page or our email address is pressed | `section`, `button`, `method` (`form` or `email`) |
| `button_click` | Any other main button is pressed, such as Install Tailor | `section`, `button` |
| `contact_form_step` | Someone reaches a new question | `step` |
| `generate_lead` | The contact form was sent | |
| `contact_form_failed` | It could not be sent | |

`section` is the heading of that part of the page, or `Header`, `Phone menu`, `Footer` or `Contact form`. If a heading is reworded, its numbers start again under the new words. Time stops when the tab is hidden, or after a minute with no scrolling, moving or typing.

Never send what people type or pick in the form. A test checks this.

## Asking first

People in the EU, the UK, Switzerland, Norway, Iceland and Liechtenstein are asked before anything loads from Google. So is anyone whose country we can't tell. Others are counted straight away, unless their browser sends Global Privacy Control. Anyone can turn it off on `/privacy/`. The list of countries is `src/data/europe.ts`.
