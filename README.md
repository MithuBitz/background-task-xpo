<div align="center">

<img src="./assets/images/icon.png" alt="bg-task app icon" width="96" />

# bg-task

**Background tasks, deep links and in-app browsing with Expo, one branch at a time.**

![Expo SDK 55](https://img.shields.io/badge/Expo_SDK-55-000020?style=flat-square&logo=expo&logoColor=white)
![React Native 0.83](https://img.shields.io/badge/React_Native-0.83-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Android and iOS](https://img.shields.io/badge/Platforms-Android_%7C_iOS-208AEF?style=flat-square)

[Branches](#branches) · [Getting started](#getting-started) · [Notes](#branch-notes) · [Project structure](#project-structure)

</div>

---

A hands-on learning project. Each branch focuses on one native capability, with a small screen to try it on a device. Check out a branch, run the app, and read its notes below.

## Branches

| Branch | Topic | Main packages | What you can try |
| --- | --- | --- | --- |
| [`main`](https://github.com/MithuBitz/background-task-xpo/tree/main) | Background tasks | Same as `feat-1` | The merged result of `feat-1` |
| [`feat-1`](https://github.com/MithuBitz/background-task-xpo/tree/feat-1) | [Background prefetch](#background-tasks--feat-1-merged-into-main) | `expo-background-task`, `expo-task-manager`, AsyncStorage | Download a feed in the background and read it from cache |
| [`deep-link`](https://github.com/MithuBitz/background-task-xpo/tree/deep-link) | [Deep linking](#deep-linking--deep-link) | `expo-linking`, `expo-router` | Build a link, parse it, and open a screen with it |
| [`web-browser`](https://github.com/MithuBitz/background-task-xpo/tree/web-browser) | [In-app browser](#in-app-browser--web-browser) | `expo-web-browser`, `expo-linking` | Open a web page without leaving the app |

Each branch builds on the one before it. Only `feat-1` has been merged into `main`.

```mermaid
gitGraph
    commit id: "Initial commit"
    commit id: "Register task"
    branch feat-1
    commit id: "Prefetch + cache"
    branch deep-link
    commit id: "Basic linking"
    commit id: "Advanced deep link"
    branch web-browser
    commit id: "In-app browser"
    checkout main
    merge feat-1
```

> [!NOTE]
> Each topic replaces the home screen (`src/app/index.tsx`), so a later branch does not show the earlier demos. Switch branches to see them.

## Getting started

**You need** [Bun](https://bun.sh), plus Android Studio for Android or Xcode on a Mac for iOS. Use a physical device to test background tasks on iOS, because they are not available in the simulator.

```bash
git clone https://github.com/MithuBitz/background-task-xpo.git
cd background-task-xpo
git switch feat-1          # or main, deep-link, web-browser
bun install
bunx expo run:android      # or: bunx expo run:ios
```

This creates a development build and starts the dev server. Later, `bunx expo start` is enough unless native dependencies or `app.json` change.

After switching branches, run `bun install` again. Rebuild the app too, because native packages and plugins differ between branches.

<details>
<summary><b>Build in the cloud with EAS instead</b></summary>

<br />

`eas.json` defines `development`, `preview` and `production` profiles.

```bash
bunx eas-cli build --profile development --platform android
```

The EAS project ID in `app.json` belongs to the repository owner. In a fork, remove `extra.eas.projectId` and run `bunx eas-cli init` to link your own project.

</details>

## Branch notes

### Background tasks · `feat-1`, merged into `main`

**Goal:** download posts while the app is in the background, so they are ready the next time it opens.

```mermaid
flowchart LR
    A[Register task] --> B[OS picks a time]
    B --> C[Fetch posts]
    C --> D[(AsyncStorage)]
    D --> E[Show cached feed on launch]
```

```ts
// Module scope, outside any React component
TaskManager.defineTask(PREFETCH_TASK, async () => {
  try {
    await prefetchFeed();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

// Anywhere in the app
await BackgroundTask.registerTaskAsync(PREFETCH_TASK, { minimumInterval: 15 });
```

**Key points**

- **Define globally, register anywhere.** The system can start the task without rendering a screen, so `defineTask` must run when the file loads.
- **The interval is a minimum, in minutes.** Android uses WorkManager, with a 15-minute floor. iOS uses BGTaskScheduler, and may run the task much later.
- **Conditions apply.** The task needs a network connection and enough battery (or a charger).
- **Closing the app matters.** Swiping it away on iOS stops tasks until it is reopened. On Android this varies by manufacturer.
- **No need to wait while developing.** The **Test task now (dev)** button fetches immediately, then calls `triggerTaskWorkerForTestingAsync()` to trigger the native worker.

**Try it:** register the task, tap **Test task now (dev)**, then restart the app. The posts load from the cache.

[BackgroundTask docs](https://docs.expo.dev/versions/v55.0.0/sdk/background-task/) · [TaskManager docs](https://docs.expo.dev/versions/v55.0.0/sdk/task-manager/)

---

### Deep linking · `deep-link`

**Goal:** open a specific screen in the app from a URL.

```text
bgtask://details/42?ref=notes
└─┬──┘   └───┬────┘ └───┬───┘
scheme     route      query
```

| Piece | Where it lives |
| --- | --- |
| Scheme, `bgtask` | `scheme` in `app.json` |
| Route, `details/42` | `src/app/details/[id].tsx` |
| Values, `id` and `ref` | `useLocalSearchParams()` |

```ts
const url = Linking.createURL("details/42", { queryParams: { ref: "notes" } });
const { path, queryParams } = Linking.parse(url);

await Linking.openURL(url);
```

**Key points**

- **Expo Router handles incoming links.** A matching file in `src/app/` is all a route needs, with no URL listener.
- **Keep the back button working.** `unstable_settings = { anchor: 'index' }` places the home screen beneath a deep-linked screen.
- **Use `createURL` instead of hardcoding links.** It produces the right URL for the environment, such as `exp://` in Expo Go.
- **Navigation changed here.** This branch replaces the tab layout with a `Stack`.

The branch's first commit, `a29b641`, covers links that go *out* of the app: websites, `tel:`, `mailto:`, maps, and the app's settings page through `Linking.openSettings()`.

**Try it:** tap **Open this deep link**, or send the link from a terminal with the app installed:

```bash
bunx uri-scheme open "bgtask://details/42?ref=notes" --android   # or --ios
```

[Linking docs](https://docs.expo.dev/versions/v55.0.0/sdk/linking/) · [Expo Router docs](https://docs.expo.dev/router/introduction/)

---

### In-app browser · `web-browser`

**Goal:** show a web page over the app instead of sending the user to another one.

```ts
const result = await WebBrowser.openBrowserAsync("https://expo.dev", {
  toolbarColor: "#208AEF",
  controlsColor: "#FFFFFF", // iOS
  enableBarCollapsing: true,
});
```

| | `Linking.openURL` | `WebBrowser.openBrowserAsync` |
| --- | --- | --- |
| **Opens in** | Another app | Chrome Custom Tabs (Android) or `SFSafariViewController` (iOS) |
| **Best for** | `mailto:`, `tel:`, maps | Articles, help pages, privacy policies |

**Key points**

- **Results differ by platform.** The demo prints the returned result on screen, so you can compare Android and iOS.
- **Use a different method for sign-in.** `openAuthSessionAsync` is designed for authentication redirects.
- **Handle failure when opening other apps.** `Linking.openURL` rejects if nothing can open the link, so the mail example wraps it in `try/catch`.

**Try it:** tap **Open page in-app**, close the page, and check the result. Then tap **Open mail** to compare.

[WebBrowser docs](https://docs.expo.dev/versions/v55.0.0/sdk/webbrowser/)

## Project structure

```text
src/
├── app/                  Routes (Expo Router)
│   ├── _layout.tsx       Theme and navigator
│   ├── index.tsx         The current branch's demo
│   ├── explore.tsx       Expo starter screen
│   └── details/[id].tsx  Deep link target (deep-link, web-browser)
├── components/           Themed text, views and shared UI
├── constants/theme.ts    Colors, fonts and spacing
└── hooks/                Theme and color scheme
app.json                  App config, URL scheme and plugins
eas.json                  EAS build profiles
```

There are no `ios/` or `android/` folders in the repository. Expo generates them, so native settings belong in `app.json`.

## Commands

| Command | Purpose |
| --- | --- |
| `bunx expo start` | Start the dev server |
| `bunx expo run:android` / `run:ios` | Build and run a development build |
| `bunx expo install <package>` | Add a package version that matches the SDK |
| `bunx tsc --noEmit` | Check types |
| `bunx expo-doctor` | Find dependency and config problems |
