# EcoScan · Webcam waste classifier

EcoScan runs a Teachable Machine image model in the browser. It uses a confidence threshold to decide when to display a waste category from the camera feed.

## Why I built this

I wanted to see how a browser could turn a live camera feed into a useful classification demo. The main interface decision was when to show a result. A classifier can rank categories even with an empty frame, so the app needs a way to withhold a weak prediction.

## How it works

| Source | Responsibility |
| --- | --- |
| [index.html](index.html) | Loads TensorFlow.js, the Teachable Machine image library and the page controls. |
| [script.js](script.js) | Loads model metadata and weights, evaluates the webcam frame and selects the largest probability. |
| [growth_script.js](growth_script.js) | Preloads images for the separate tree growth animation. |

## Design decisions and trade-offs

Starting the camera launches the model request and media stream request together with `Promise.all`. Once both are ready, the video feeds the prediction loop. The code reduces the class list to its highest probability and requires that value to exceed 0.85.

A higher threshold can reduce distracting labels while leaving more frames unanswered. The threshold is a UI decision. Measuring accuracy would require labeled examples and an evaluation procedure independent of the live demo.

## Camera lifecycle

The loop schedules the next frame with `requestAnimationFrame`. Stop Camera cancels the scheduled callback and stops the stream tracks. This distinction matters because hiding a video element by itself does not release the camera.

## Local setup

### 1. Get the source

```sh
git clone https://github.com/itsroshan09/Ecoscan.git
cd Ecoscan
```

### 2. Prepare the runtime

Serve the repository root with Python 3 using `python -m http.server 8000 --bind 127.0.0.1`. Open [localhost:8000](http://localhost:8000/) in a modern browser. Allow camera access. An internet connection is needed for the external libraries and hosted model. Use HTTPS when serving from a remote host.

### 3. Configure the demo

Run `python --version` to confirm Python 3. On Windows, `py -3 -m http.server 8000 --bind 127.0.0.1` is an alternative. Open the page from localhost, close other programs using the camera and choose Start Camera. A static server is sufficient because the classifier runs in the browser.

## Walkthrough

Place one object against a plain background and vary its angle or distance. The result branch requires the highest model probability to exceed **0.85**. Compare this with a cluttered frame. Stop the camera when finished.

## What to verify

These are manual checks for a local build.

| Scenario | What to inspect |
| --- | --- |
| Object against a plain wall | Watch how the displayed result responds to camera distance. |
| Model response of exactly 0.85 | The code uses strict greater-than, so this value does not pass the display threshold. |
| Stop and restart | Check that the old camera indicator goes away and that the new session has one active preview. |
| Page opens but predictions never start | Check both the camera permission and requests for metadata and weights. |

## What I would improve next

Stabilize the label across several consecutive frames, measure false positives by class on a labeled set and add an explicit unknown state for unfamiliar objects. Keep disposal guidance separate from model confidence.

## Model configuration

The model URL in `script.js` must serve `model.json`, `metadata.json` and the referenced weights. The 0.85 cutoff is a display rule, not a measured accuracy score.
