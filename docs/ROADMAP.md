# Roadmap

Each item is small enough for one branch and one pull request.

## Good first changes
1. **Add five more cities.** Extend `src/lib/cities.ts` and check that the ranking still reads well on a phone.
2. **Remember chosen cities.** Save the selection in the browser and handle blocked storage.
3. **Shareable links.** Keep the cities, period and measure in the page address.
4. **City search.** Filter the ranking by name or state.
5. **Download as CSV.** Export the period and cities on screen.

## Features
6. **India's National AQI.** Calculate it from the pollutant averages and add a switch between scales.
7. **City pages.** Show every pollutant for one city as small charts.
8. **Map view.** Plot the cities on a map, coloured by category and labelled.
9. **Best hours.** Show which hours of the day usually have the cleanest air.
10. **24-hour forecast.** Collect forecast hours and draw them apart from past readings.

## Quality
11. **Component tests.** Cover choosing cities and the empty and failed states.
12. **Accessibility check.** Test with a screen reader and fix what it finds.
13. **Stale data warning.** Tell visitors when the latest reading is over six hours old.
14. **Failure alert.** Open an issue when data collection fails twice in a row.
