# Cove

Cove is an interactive 3D home and interior design viewer. The current model, T11 2707, includes room layouts, furniture, joinery, ceiling fixtures, and adjustable lighting.

[Open T11 2707](https://sameeradsv.github.io/cove/)

## Controls

- Choose a room or joinery detail from the area dropdown. Drag to orbit, use **Pan** to move the view, scroll to zoom, or use **Fit** to recenter.
- Use **View options** for camera angles, wardrobe door positions, bed mechanisms, and ceiling plans.
- Use **View options** to pull out the mirror in the kids bedroom, lower the utility drying rack, or run the robot cleaner preview. The preview uses a 348 mm wide, 115 mm high robot and pauses at modeled obstructions.
- Open **Lighting** to choose the time of day, or switch the fixed 3000 K warm and 5000 K cool circuits independently. The toolbar and backdrop follow the selected lighting, with transitions disabled when reduced motion is enabled.
- Open **Japandi palettes** to choose a scheme for the whole home or a room. Choose individual material shades, including wardrobe fronts, or use **Shuffle shades**. Room choices are saved in the browser. Wall paint applies to the face within the room. White floor tiles stay fixed across palettes.
- Use **Save image** to download a PNG of the current model view with its lighting backdrop.
- On touchscreens, drag with one finger to orbit, drag with two fingers to pan, and pinch to zoom. On narrow screens, **View options** also holds auto-rotate, wireframe, and image export.

## Run locally

Open [index.html](index.html) in a WebGL-capable browser. The model, styles, and scripts are embedded in the HTML.

## Deployment

GitHub Pages serves the root of the main branch. Fixture positions and dimensions in the model are approximate.
