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
