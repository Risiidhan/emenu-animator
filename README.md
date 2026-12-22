# emenu-animator

Full-screen status animations for the eMenu apps, driven by props. The coin payment animation is the first one: a coin that waits while a payment is processing, then flies off to a tick, or drops to a cross, a dash or an exclamation mark.

The app decides which stage is showing and passes the words. The library draws the screen and plays the motion between stages.

## Stages

| `AnimationType`      | What plays                                          |
| -------------------- | --------------------------------------------------- |
| `PAYMENT_PROCESSING` | The coin floats while speed lines stream past       |
| `PAYMENT_SUCCESS`    | The coin flies off and a tick lands, then the words |
| `PAYMENT_FAILURE`    | The coin drops and a cross lands                    |
| `PAYMENT_TIMEOUT`    | The coin drops and an exclamation mark lands        |
| `PAYMENT_CANCELLED`  | The coin drops and a dash lands                     |

Change `component` on the same `Animator` and the coin carries on from where it is; it does not restart.

## Install

The package is installed from this repository; it is not on the npm registry.

```sh
yarn add emenu-animator@github:Risiidhan/emenu-animator#shadow
```

`shadow` is the branch with everything merged. Yarn pins the commit in `yarn.lock`, so run `yarn upgrade emenu-animator` to pick up later pushes.

In a Next app, let Next compile the package's TypeScript source:

```ts
// next.config.ts
transpilePackages: ["emenu-animator"],
```

In the app's stylesheet, after `@import "tailwindcss";`:

```css
@import "emenu-animator/styles/animator.css";

/* Tailwind reads the library's files for the classes they use. */
@source "../../../node_modules/emenu-animator";
```

The `@source` path is relative to the stylesheet. `styles/animator.css` holds the DLS tokens and the few extra classes the library adds, without Tailwind itself.

The DLS theme defines `border-input`. An app that already has its own `--color-input` gets the DLS colour on that class once the stylesheet is imported; to keep its own, it sets the name back after the import:

```css
@theme inline {
  --border-color-input: var(--input);
}
```

## Use

```tsx
import { AnimationType, Animator } from "emenu-animator";

<Animator
  component={AnimationType.PAYMENT_SUCCESS}
  label="Payment status"
  config={{
    title: "Payment successful",
    description: "AED 84.00",
    chip: <SavedChip amount="AED 12.00" />,
  }}
/>;
```

### Props

| Prop        | Type              | What it is                                    |
| ----------- | ----------------- | --------------------------------------------- |
| `component` | `AnimationType`   | The stage to show                             |
| `config`    | `AnimationConfig` | The words and slots for that stage            |
| `label`     | `string`          | The accessible name of the full-screen dialog |

### `config`

Only `title` is required. Every other entry takes any component of the app's.

| Entry         | Type        | Where it goes                                              |
| ------------- | ----------- | ---------------------------------------------------------- |
| `title`       | `string`    | The heading under the coin                                 |
| `description` | `ReactNode` | The line under the heading                                 |
| `chip`        | `ReactNode` | Under the words, for example a "You saved" pill            |
| `top`         | `ReactNode` | The top of the screen, for example an offline banner       |
| `action`      | `ReactNode` | The bottom of the screen, for example a "Try again" button |
| `coinSign`    | `ReactNode` | The sign on the coin's face; the dirham sign when left out |

### A coin sign of your own

The sign on the coin can change per outlet. Pass SVG content drawn in a 56 × 48 box with no fill of its own; the coin colours it.

```tsx
const OutletSign = () => <path d="…" />;

<Animator
  component={component}
  label="Payment status"
  config={{ title, coinSign: <OutletSign /> }}
/>;
```

`DirhamSign` is exported as the default and as a pattern to copy.

## What the app needs

- `react` and `react-dom` 18 or later, and `motion` 12 or later.
- Tailwind 4 with the eMenu DLS theme. The library's colours are DLS class names (`bg-canvas`, `text-strong`). `styles/animator.css` brings the tokens and the few extra classes the library adds; see Install.
- A bundler that handles TypeScript sources and CSS modules. The package ships its source; there is no build step. In Next that means `transpilePackages`.

## Develop

```sh
yarn install
yarn dev          # the preview page, on port 5180
yarn check-types
```

The preview page lives in `preview/`, which is kept out of the repository, so `yarn dev` needs a local copy of that folder.

## Layout

```
Animator.tsx        maps an AnimationType to its stage
components/         one file per stage
shared/             the parts stages are built from: coin, marks, effects, backgrounds, layout
animationUtils/     timings and sequences, one folder per part
types/              enums and types
styles/             animator.css for apps, the preview's Tailwind entry, and the DLS tokens
```
