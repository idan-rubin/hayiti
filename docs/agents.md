# For agents

Agents connecting over MCP receive the trip-building instructions during initialization. The [Map My Trip skill](../skills/map-my-trip/SKILL.md) covers source checks, identifying the correct venue, resolving visit order, and saving the route. For an untimed purchase the agent checks branch-specific hours and the traveler's account before using distance to break a tie. A booking time or a bank posting can differ from the time of a visit.

ChatGPT connects to the hosted journal using OAuth and the [MCP connection manifest](../directory/mcp.json). With hayiti connected, try asking “Which trips are in my journal?” or “Where did I go on the first day of my trip?” ChatGPT reads trips saved to your hosted account. The portable journal keeps its own copy.

ChatGPT uses `list_trips`, `get_day` and `add_trip_stops` to reconcile approved visits. `list_google_pins` pages through saved places, and `restore_google_pin` brings back one the traveler removed, only at their request. When the traveler supplies a missing branch or chooses a general place label, `correct_stop_location` updates the existing stop using the revision from `get_day`. The agent uses `set_day_routes` to save estimated paths for adjacent stops on a day. A proposed order can be saved with the paths in the same operation. Supply the previously read and proposed sequences of mapped visit, pickup and drop-off IDs in `order: {previous, next}`. A mismatch prompts a fresh read before applying changes.

If a traveler identifies a misclassified taxi ride, read `get_day` and pass its `revision` as `expectedRevision` to `set_day_routes`. Set `correctTaxi: true` on that exact leg and supply walking directions or an explicit gap. The former pickup and drop-off become ordinary visits. They can then be reordered independently. Portable route files accept the same correction flag on the leg.

## Continuing a trip conversation

Today the hosted map and ChatGPT share trip records through the tools above. Hayiti has no adapter to read or append messages in a native ChatGPT thread. The following is the acceptance case for adding that capability.

1. In a private ChatGPT conversation about a synthetic trip, ask about a stop and receive a reply. Open that conversation in Hayiti. Both messages should appear with their original wording, speakers and order.
2. Select another day and stop. Ask “Where did I go after this?” in Hayiti. The agent should use the selected trip, local date and stop as context. Return to the original ChatGPT thread and continue from the question and reply there. Refresh each view and check that each turn appears once.
3. Open a shared map link and a second account. Both must keep the traveler’s conversation private. The traveler can browse dates and stops without starting an exchange or changing the itinerary.

The same continuity requirement applies to the other [Agentic Skins](https://github.com/idan-rubin/agentic-skins) reference app, weightomo. Each skin carries its own view context.

## Generate directions with OSRM

An agent with access to an OSRM-compatible router can use the bundled TypeScript adapter. Configure the route URLs for the pedestrian and driving datasets available to you. OSRM's travel mode depends on the profile used to prepare each dataset. The adapter also checks the travel mode returned by the router. [OSRM API documentation](https://project-osrm.org/docs/v5.24.0/api/)

For example, two local OSRM instances might serve the pedestrian and driving datasets on ports 5001 and 5002. A plan contains only the pairs that need directions. Each pair identifies the adjacent stop IDs and endpoints in latitude, longitude order. Omit `type` for an estimated walk or specify `taxi` for a known ride.

```json
{"tripId":"example","days":[{"date":"2026-03-12","legs":[{"a":"cafe","b":"museum","from":[51.92,4.48],"to":[51.918,4.476]}]}]}
```

```sh
HAYITI_WALK_ROUTE_URL=http://localhost:5001/route/v1/foot \
HAYITI_DRIVE_ROUTE_URL=http://localhost:5002/route/v1/driving \
node scripts/route-trip.ts < plan.json > routes.json
```

Save each day's `routes` with `set_day_routes`, or open **Sources and import → Files** and import the package into the matching trip. A routing service receives endpoint coordinates. The adapter makes sequential requests and reuses repeated coordinate pairs within the same run. Pairs with no usable route are omitted and reported on stderr, preserving their previous display. A service failure stops the run before it emits a package.
