# Cove

Cove is an interactive 3D home and interior design viewer for T11 2707.

[Open the public preview](https://sameeradsv.github.io/cove/)

## Overview and walkthrough

- The overview keeps the room picker, orbit, pan, zoom, and **Fit** controls. **View options** holds alternate cameras, the ceiling plan, the robot preview, and narrow-screen tools.
- Use **Enter house** and choose a woman or man eye height. Start near the main entrance, walk with WASD or arrows, and drag to look or enable **Mouse look**. On touchscreens, use the joystick and swipe the scene. **Rooms** jumps directly to a room. Click or tap visible floor to walk there while the camera stays at the selected eye height. The walkthrough time control switches between Daylight, Sunset, and Night while keeping individual switch states. **Rooms → Balcony** starts facing an illustrative skyline from the 27th floor.
- Click or tap fixtures, furniture, wardrobe panels, or individual rockers on the wall switchboards. With keyboard controls, aim the crosshair at the object and press **E**. Different wardrobe panels open their respective sliding bays. Bedroom loft and window-seat doors hinge independently. The kitchen and pantry have hinged overhead storage. Mirrors reflect the room from the current viewpoint. The swing backrest flips over its horizontal pivot, reversing which edge is on top. Wardrobe door faces are plain. **Design** contains finish, material, and layout choices.
- In-room switchboards are modeled at 1,350 mm above the floor and ceiling fan points use the W-07 electrical sheet. Switchboards operate the confirmed custom lighting and modeled ceiling fans. Switches and fan states only affect the current session. Ceiling downlights have small round diffusers and profile lights use slim LED strips. Both cast their main light down toward the room. The drawing and dining ceiling follows the entrance-oriented sketch. Each half has one cool L-shaped profile, three cool downlights, and one fan. Two short warm profiles and a small warm Zoomer chandelier sit between the areas on separate controls. The TV profiles are built into the joinery and the crockery wiring point appears under Services. In the balcony living room, the reflected ceiling shows two cool L-shaped profiles and six cool downlights. The kids’ room has four downlights. The main bedroom has four warm corner downlights and four cool straight profiles, with one long and one short strip on each side.
- Open **View options → Electrical plan** to see selectable layers for switchboards, lamps, fans, power, entry and data, services, and the visible fire-pipe route. The ceiling view also shows the modeled 600 × 600 service grids. Locations transferred from the photographed sheet and grid drop heights are approximate.
- Start **Robot cleaner** from **View options**. The robot sweeps reachable floor in parallel passes, fills missed edges, excludes bathrooms, and returns to its starting point. The miniature map shows traced cleaning passes, bathroom boundaries, progress, pause, and restart. The preview uses the model’s furniture clearances.
- **Save image** exports the current overview and backdrop. White floor tiles stay fixed, and room paint applies to the inward-facing wall surfaces.

## Authentication and shared design

The public GitHub Pages preview has visitor access to the walkthrough, room interactions, and private design previews. GitHub Pages serves only static files.

The separate Cove server offers two roles. Visitors select an eye height and enter without creating a profile. The admin signs in as **admin** with a configured password. Only an authenticated admin can publish changes for everyone.

Visitors and admins can try room schemes and colors, wardrobe door patterns, granite and quartz platform finishes, cabinet edge shapes, and selected furniture positions. Visitor previews reset when the page reloads. **Publish design** saves the shared design on the Cove server, where visitors see it when they open or refresh the viewer. A stale draft must be reloaded before it can overwrite a newer publication.

## Run the authenticated edition

From the repository directory in PowerShell 7:

```powershell
$env:COVE_ADMIN_PASSWORD = Read-Host 'Enter an admin password of at least 12 characters' -MaskInput
node server.mjs
```

Open [Cove on localhost](http://localhost:4180/). Node.js 20 or newer is required. The local server listens on loopback by default. Shared design data lives in your user profile under .cove unless COVE_DATA_DIR is set. COVE_PORT changes the listening port.

For family access over the internet, deploy this same server behind HTTPS with persistent storage. Set COVE_ORIGIN to the public HTTPS origin, COVE_BIND to the host's listening interface, and COVE_ADMIN_PASSWORD in the host's secret settings. Visitors should use that server's address to see the admin's published design.

## Implementation plan

1. Keep the existing overview and add a separate walk camera, scaled avatars, floor collision checks, and touch controls.
2. Connect in-scene objects to wardrobe, bed, mirror, rack, and lighting controls.
3. Keep backing configuration separate from temporary interactions. Require server-validated admin sessions and save shared design revisions.
4. Extend the design editor as measured kitchen and utility layouts arrive. Add dimensional validation for more furniture placement and finish options before using model values for fabrication.
5. Add visitor screenshot export with a companion configuration spec. Include the published revision, room, camera, temporary lighting and furniture states, and the selected finishes, materials, and patterns. Keep export separate from shared publication.

Fixture positions, avatars, and dimensions are illustrative.

## Balcony backdrop

[balcony-skyline.jpg](balcony-skyline.jpg) was generated with the built-in ImageGen tool.

> Edit the skyline backdrop for a 27th-floor residential balcony in a 40-storey Indian tower. Keep the level camera, natural daylight, haze, distant skyline, and wide landscape framing. Add ONE clearly visible opposite residential tower of roughly 40 storeys around a sixth of the image width, just right of center, at a believable distance across the development. The viewer is at its 27th-floor eye line so roughly thirteen floors of that opposite building rise visibly above the camera horizon. Keep an open gap to the city skyline around it. Push any very close edge towers farther back so the scene reads as open, with a road and trees far below. No balcony railing, interior, text, people, branding, or watermark.

## Dimension verification

The W‑07 builder plan governs the shell, named room sizes, and scheduled openings. Cove uses printed metric dimensions as written. Inch-only sketch dimensions use the project convention of 25 mm per inch. The retained opening centre locations follow the plan drawing where no setting-out offset is labeled.

The loft bottom meets the W‑2 window heads at 2,100 mm. The 600 mm lofts finish at the false ceiling at 2,700 mm. A 100 mm ceiling drop gives a derived slab underside of 2,800 mm. Cove uses plain hinged loft doors, with no top gap. The guest window wardrobe uses the kids’ layout without the pull-out mirror.

The dimensioned shell and furniture sizes are reviewed separately from items without a written dimension. Current offsets for site joinery, sink positions, and the unconfirmed profile-light lines still need setting-out dimensions before they can be treated as exact.

The 100 mm false ceiling covers the interior, including dressing areas, washrooms, kitchen, store, utility and Puja. Service grid lines sit on the common ceiling plane. The ceiling-plan view hides the solid mesh so fixtures remain visible. The bedroom joinery has continuous cabinet-to-loft closures over the closed storage bays while keeping the separate window recesses.

## Home automation and seating

In the walkthrough, tap a symbol directly on the wall panel, or aim at it and press E. The panel controls lighting, ceiling and exhaust fans, and modeled split ACs. Secondary panels for the same zone share states. The master and guest controls remain independent. The AC state is visual and does not simulate cooling. The Electrical view distinguishes the W-07 reference marks from panels moved to retained walls beside an opening. Service-area ceiling lights are study locations while their final setting-out remains to be confirmed. The drawing-room central AC provision is mapped, pending coordination with the fan point.

The balcony-side living area has the three-seater. Tap each outside seat to extend or retract its footrest independently. The entrance-side sectional is fitted to the drawing-room wall between the kitchen approach and the main entry. The return sits toward the kitchen side.

## Kitchen, store and guest bench elevations

The guest bench follows the 6 ft by 2 ft drawing with five 14 in front panels, 16 in to the top of the case including wheels, and a separate 1 in cushion lip. The store has joinery on its left and opposite walls with a shared 24 in open corner. Its W-07 ventilator remains 700 × 900 mm.

The kitchen retains the W-07 horizontal setting-out for the 1,200 × 900 mm window. The head is 2,100 mm and the sill is 1,200 mm, so the 600 mm window-wall loft finishes at the 2,700 mm false ceiling. The two kitchen elevations use their written cabinet widths and depths. The wall lengths do not include the perpendicular corner allowance. The two glass display cases flank the chimney. The window wall keeps the loft and appliance tower. In the store, click the tall pantry door to see its door-mounted racks swing outward and its inner shelves advance together. Door hardware, finishes and appliance models are illustrative.

## Design stats

The translucent Design stats panel shows the current whole-house design review in the overview and walkthrough. The panel starts collapsed on smaller screens. The **3.7/5** overall score is the unweighted average of the nine ratings. The scores assess the current model and design choices.

| Factor | Score out of 5 | Rationale |
| --- | ---: | --- |
| Daily use | 4.25 | The fold-down study table, extendable dining table and clear main entry support everyday use. |
| Storage | 4.25 | Full-height wardrobes, the linked pantry shelves and individual bench compartments give frequently used items dedicated storage. |
| Cleaning | 3.25 | White tile and clearances under floating furniture help floor cleaning. Display shelves, plants and instruments still need dusting. |
| Material care | 3.00 | Stone, textiles and metals are still finish choices. Their cleaning needs depend on the final materials. |
| Japandi layout | 4.00 | Low furniture, simple continuous profiles and a folding workstation keep the rooms visually open. |
| Japandi finishes | 3.75 | Timber, ceramics and botanical accents form a coordinated palette. The final finishes are still open. |
| Light & comfort | 4.00 | Aligned fixtures, separate lighting groups and inset mirror lighting support different tasks and times of day. |
| Service access | 3.50 | The utility, wall-side basin tap and revised cabinet access improve the layout. Final hardware and service clearances need site confirmation. |
| Cost & buildability | 3.00 | The custom joinery, folding hardware and lighting details still need supplier quotes and shop drawings. |

The crockery wall has a detached 300 × 300 mm rounded-bottom glass display on the left and a right-rounded cabinet below. The cabinet finishes at 750 mm above the floor and has a 375 mm projection and 150 mm underclearance. Display height and offset are model fit dimensions. Kitchen, Puja and dining hand-wash entrances use a 900 mm clear width, 2,400 mm clear height and rounded upper corners with solid wall above.

The kitchen fridge uses full-height left and right doors in the existing appliance position.

## Walkthrough doors and controls

Click or tap a room door to switch between closed and open at 90 degrees. The doors start open and their positions affect walking and cleaning routes. Enter house starts just inside the main entrance, facing the drawing room. The balcony slider opens one bay. Aim with Mouse look and press E to interact from the centre reticle. The reticle appears while Mouse look is active.

The crockery cabinet follows the dining wall to the hand-wash jamb. Its right end curves on the room-facing side and stays square against the wall. The common-area electrical overlay shows W-07 source locations. In the walkthrough, a common-area panel mounts only to the face indicated in the drawing where that wall exists in Cove. Unmounted marks remain visible in the Electrical view. The restored guest-suite partition carries the living-room panel on its W-07 wall face. The dining panel also provides access to the Puja circuits in the simulation.

The kitchen upper doors and appliance tower align at 1,500 mm and 2,100 mm, and fixed returns join the two upper runs at the corner. The 24 in appliance bays are modeled at 600 mm each. The microwave sits in the lower bay above the 75 mm filler. Click the glass front to lift it and slide it into the pocket above the microwave. Click its exposed pull to close it. Raise the upper shutter to pull the mixer out on its tray. Closing the shutter returns the tray to its stowed position. The indicated Tandem and basket heights are modeled as internal hardware heights. The window-wall base has two stacked 32 in Tandem drawers next to a 32 in cabinet with two hinged doors, meeting-edge pulls and a shelf.

The dining and drawing-room display cases now meet the 2,700 mm finished ceiling. The guest bench fronts open independently into five storage bays. The dining table moves with all six chairs, including their backs.

## Wardrobe joins and door sensors

Wardrobe doors extend up to the underside of the loft with a 3 mm operating seam. The guest window seat and its overhead cabinetry run to the right wall, while the scheduled window stays in place. TV and wardrobe wiring feeds are shown in the Electrical view. The interior strips switch with their cabinet doors and are excluded from wall panels and lighting controls. Wardrobe strips are cool and TV cabinet strips are warm.

The kids’ bedroom door is hinged on the opposite jamb and still opens into the bedroom. The standalone block across from its entrance was removed. The master left wall has two floating ledges with top heights of 900 and 750 mm, spans of 1,500 and 900 mm, and a 300 mm overlap. The upper ledge starts at the window-wall corner.

The guest dressing wardrobe and loft meet the right wall. The Murphy-bed bedside ledge follows the original right nightstand height and extends to the corner. The arched mirror above it aligns with the 600 mm bench projection. The master mirror starts at floor level. Both mirrors finish at 2,100 mm.

The three master ledges project 250 mm. The ledge beside the sit-out uses the kids’ ledge length and mounting height.

The utility platform and base run to the window-end wall. Two hinged utility cupboards share the kitchen water-filter cabinet datum and 350 mm depth. The platform cupboard is 600 mm wide, and the cupboard behind the utility door is 900 mm wide and starts at the far corner so the entry door can swing fully open. Both are 600 mm high.

The master window workstation starts at the ledge height of 900 mm. The right-hand controls adjust it from 700 to 1,200 mm in 50 mm steps. Click or tap the chair to swivel it. Click or tap the dining table to reveal the centre extension leaf. Four chairs are modeled in both configurations. The kitchen blind corner is served by one pull-out on the window run. The fixed master and guest mirrors light up when approached in the walkthrough.

The revised utility elevation places the washbasin at 875 mm with a 125 mm step up to the 1,000 mm appliance counter. The dishwasher and washing machine sit below the 600 mm deep counter. The hinged cupboard above the appliances measures 900 × 600 × 300 mm. Appliance bay widths and the outlet location are fitted from the sketch.

The drawing room uses a single continuous L-shaped sofa cushion. The chimney-side display extends to the kitchen corner. The living and drawing seating areas have low teapoys, and the glass cabinets contain ceramics and a few decorative objects. The drawing and crockery accent walls use botanical wallpaper, with a framed misty landscape above the crockery unit. The artwork textures are generated locally with Canvas and share a single WebGL texture.

White floor tiles are shown with 600 mm square modules, using the project’s 25 mm per inch convention. The dining table retains its 600 mm extension and four chairs, and the upholstered sofa profiles keep their original placement and mechanisms. The utility’s left side has an unglazed corridor opening. The glimpse of the corridor is illustrative.

The main entrance swings away from the drawing-room sofa. The sofa stops 300 mm before the entrance wall. The two fixed mirrors have timber frames and presence-controlled LED traces inset by 25 mm on the glass. The guest mirror frame starts 300 mm from the corner. The ledge below matches the projection and thickness of the room’s TV ledge.

The main bedroom uses matching 100 mm-thick ledges for the modeled Casio keyboard and violin. The kids’ folding desk starts stowed below the side window. Click the folded desk in the walkthrough or use its room-view marker to open it. The dining hand-wash tap is at the wall-side edge, and the tall pantry cabinet opens from the opposite hinge with its linked interior shelves.

The guest Murphy bed has a 600 mm-tall loft up to the false ceiling and a plain two-panel wardrobe-style front in the stowed position. The loft doors open separately. Three shaded downlights below the loft turn on when the bed is deployed. The main bedroom floating bed uses a continuous warm U-shaped rope light. The kids’ window seat opens with one lid hinged along the window. The pull-out mirror ends at the 2,100 mm window head, and the loft continues to the room corner.

The Puja entry has equal leaves centered between matching side fillers. Each leaf opens independently. The left leaf folds 165° out toward dining. The right leaf swings inward with clearance from the Puja wall. Each has a solid 900 mm timber base, four blank Ashta Lakshmi image mounts on the fluted hinge-side strip, and four brass bells toward the handle. The leaves reach 2,100 mm, with a fixed panel above to 2,400 mm. Click either leaf in the walkthrough to open it.
