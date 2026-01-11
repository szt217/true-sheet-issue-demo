# `onWillDismiss` fires prematurely during interactive drag gesture

## Description

When a user interactively drags a sheet to dismiss it, `onWillDismiss` fires as soon as the drag crosses the dismiss threshold—even if the user then drags the sheet back up and cancels the dismiss.

The callback fires at the **start** of the potential dismiss, not when the dismiss is actually **confirmed** (i.e., when the user releases their finger).

## Current Behavior

1. User drags sheet down past the dismiss threshold
2. `onWillDismiss` fires immediately when threshold is crossed
3. User drags sheet back up (without releasing)
4. User releases finger - sheet stays open
5. `onWillDismiss` was fired but dismiss never happened

## Expected Behavior

`onWillDismiss` should only fire when the dismiss is **confirmed** - meaning:
- The user has released their finger AND
- The sheet will actually proceed to dismiss

This would make it a reliable signal that the sheet **will** dismiss, not that it **might** dismiss.

## Use Case

I need to perform cleanup/preparation actions when the sheet is about to close. With the current behavior, I can't reliably use `onWillDismiss` because:

1. If I trigger side effects in `onWillDismiss`, they happen even when the user cancels the dismiss
2. I have no way to know if the dismiss was cancelled after `onWillDismiss` fired
3. I can't use `onDismiss` (onDidDismiss) because that fires too late - after the animation completes

## Proposed Solution

The ideal behavior would be:

- **`onWillDismiss`**: Fires when the user **releases their finger** and the sheet **will** proceed to dismiss (but animation hasn't started yet)
- **`onDismiss`**: Fires when the dismiss animation **completes** (current behavior)

Alternatively, a new callback like `onDismissGestureStart` could fire when the threshold is crossed, while `onWillDismiss` fires on confirmed dismiss.

## iOS Implementation Context

On iOS, `UISheetPresentationController` provides the `sheetPresentationControllerWillDismiss` delegate method. The timing of when this fires during interactive gestures may be the root cause. You may need to track the gesture state to only fire the JS callback when the gesture ends with a confirmed dismiss.

## Environment

- react-native-true-sheet version: 1.1.4
- React Native version: 0.76.3
- Platform: iOS (primarily - may also affect Android)
- Expo SDK: 52

## Reproduction

A minimal reproduction app is available that:
- Shows an event log with timestamps
- Demonstrates the premature firing during interactive drag
- Includes step-by-step instructions to reproduce

```tsx
// Key observation: onWillDismiss fires here even if dismiss is cancelled
<TrueSheet
  onDismiss={() => {
    // Fires when animation completes - too late for some use cases
    console.log('onDismiss - animation complete');
  }}
  // Need a callback that fires when dismiss is CONFIRMED but not yet animated
>
```

## Related

This behavior is similar to issues in other sheet libraries where the "will dismiss" callback timing doesn't account for interactive gesture cancellation.
