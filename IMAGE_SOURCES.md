# Image sources

These photographs are downloaded into `public/assets/space` and served locally. The source pages list each photo as free under the Pexels License. Pexels permits free commercial use without attribution. The license still prohibits uses such as implying endorsement by a person or brand shown in a photo.

- `planetary-rover-test.jpg`: Mars rover prototype at a NASA test facility, by Ramaz Bluashvili. https://www.pexels.com/photo/mars-rover-prototype-at-nasa-s-test-facility-32083788/
- `industrial-robot-arm.jpg`: Industrial robot arm in a manufacturing facility, by Freek Wolsink. https://www.pexels.com/photo/industrial-robot-arm-in-a-manufacturing-facility-34207359/
- `robotic-arm-lab.jpg`: Advanced robotic arm in a Mexico City laboratory, by Diego Martinez. https://www.pexels.com/photo/advanced-robotic-arm-in-mexico-city-laboratory-29320998/
- `outpost-analog.jpg`: Desert research station with Mars-like terrain, by Wine Food Travel. https://www.pexels.com/photo/desert-research-station-with-mars-like-terrain-36572764/
- `moon-surface.jpg`: Craters on the Moon's surface, by Antonio Moura. https://www.pexels.com/photo/craters-on-moon-surface-7615732/
- `robot-control-board.jpg`: Close-up of a microchip and circuit board, by ClickerHappy. https://www.pexels.com/photo/shallow-focus-photography-of-black-circuit-board-1448561/

License: https://www.pexels.com/license/

## Interactive Moon

Credit to NASA’s Scientific Visualization Studio, [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/), visualizations by Ernie Wright. The Three.js globe uses the [2019 LROC color map](https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_poles_4k.tif) and a tangent-space normal map derived from [LOLA elevation data](https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/ldem_16_uint.tif). Both are stored locally as WebP textures. The lighting, orbital path and relief are illustrative.

The industrial arm is an original interactive geometry study. The model illustrates the mission and does not represent released hardware.

The desktop and mobile images in `public/assets/stills` are frames captured directly from the Three.js models in this prototype. The same NASA texture credits apply to the Moon frames.

The lower resolution luminance map in `public/assets/lunar/lroc-1k.bin` is a single-channel 1024 × 512 version of the same NASA LROC texture for the software renderer. The silent film in `public/assets/mission.mp4` was recorded from the local Three.js scene with the camera centered for standalone viewing. It uses the same lunar maps and robot geometry.

## Thon Doe announcement

The P02 film is the team's own landscape export from the moving-panel trial, copied from Thon Doe/Videos/P02/Motion/Landscape/Reach.mp4. Its poster is a frame at 12.96 s. The suit is illustrative. The measured surface is a rigid right hand. No hardware footage is used.

The comparison in src/pages/ReachResults.jsx uses peak_N and contact_s from the local Thon Doe project. Its rows in order come from Proto01/Results/far.json, Proto02/Results/far.json, Proto02/Motion/Results/flow.json and Proto02/Motion/Results/decline.json. The first two rows compare the same fixed panel position. The film depicts the third row. The fourth run declined the reach. The values are rounded only for display.

### Thon Doe walking update, 22 December 2026

The walk, single step, two-step test and loss of balance are local P02 MuJoCo simulation recordings. The solver exports and their posters are stored as stride, step, pair and fall under public/news. The graph values in src/pages/loads.json are the 50 Hz vertical force samples from the corresponding runs, beginning at 0.40 s. The interactive artwork in stride.bin contains 44,000 surface samples with link weights and 180 sets of solved transforms. It is a visualization of three walking cycles. The projected afterimages are illustrative.

The walking viewer renders public/news/stride.bin. Its first frame (walk-pose.webp) and 24-frame CSS loop (walk-cycle.webp) come from the same point projection and sampled joint transforms. The loop samples a 1.2 second cycle starting at frame 7. The archive thumbnail (walk-thumb.webp) is an 832 pixel wide copy of Portrait.jpg.

The six cinematic illustrations were rendered with Blender Cycles from the project geometry. Portrait and Studio show the detailed TD055 exterior. Drift and Crossing use P02 walking poses on a modeled sand surface. Orbit and Transit are posed illustrations with NASA photographs of Earth. None of the environments represent test conditions.

The studio and desert illumination maps and sand textures are from Poly Haven under CC0. See [Studio Small 08](https://polyhaven.com/a/studio_small_08), [Klippad Sunrise 2](https://polyhaven.com/a/klippad_sunrise_2), [Rogland Sunset](https://polyhaven.com/a/rogland_sunset) and [Sand 03](https://polyhaven.com/a/sand_03). The orbital backgrounds use [ISS007-E-16249](https://images.nasa.gov/details/iss007e16249) and [ISS067-E-70919](https://science.nasa.gov/earth/earth-observatory/an-atmosphere-of-exploration-150300/), courtesy of the Earth Science and Remote Sensing Unit, NASA Johnson Space Center.

The walking reference uses CMU Graphics Lab motion capture subject 07, sequence 01 (http://mocap.cs.cmu.edu, NSF EIA-0196217) and the Fukuchi et al. walking dataset (https://doi.org/10.6084/m9.figshare.5722711.v6).
