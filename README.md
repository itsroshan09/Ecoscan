# EcoScan · Webcam waste classifier

EcoScan runs a Teachable Machine image model in the browser. It uses a confidence threshold to decide when to display a waste category from the camera feed.

## How it works

| Source | Responsibility |
| --- | --- |
| [index.html](index.html) | Loads TensorFlow.js, the Teachable Machine image library and the page controls. |
| [script.js](script.js) | Loads model metadata and weights, evaluates the webcam frame and selects the largest probability. |
| [growth_script.js](growth_script.js) | Preloads images for the separate tree growth animation. |

## Local setup

Serve the repository root with Python 3 using `python -m http.server 8000 --bind 127.0.0.1`. Open [localhost:8000](http://localhost:8000/) in a modern browser. Allow camera access. An internet connection is needed for the external libraries and hosted model. Use HTTPS when serving from a remote host.

## Walkthrough

Place one object against a plain background and vary its angle or distance. The result branch requires the highest model probability to exceed **0.85**. Compare this with a cluttered frame. Stop the camera when finished.

## Model configuration

The model URL in `script.js` must serve `model.json`, `metadata.json` and the referenced weights. The 0.85 cutoff is a display rule, not a measured accuracy score.
