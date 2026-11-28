# bracketry

Type a list of players and get a seeded knockout bracket you can click through, or a full round-robin with a live standings table.

![Light theme, knockout](docs/screenshots/knockout.png)
![Dark theme, round robin](docs/screenshots/roundrobin-dark.png)

## Notes

- Standard seeding (1 v 8, 4 v 5, 2 v 7, 3 v 6) so top seeds meet late. Non-power-of-two fields get byes for the top seeds.
- Click a name to advance them, click again to undo. Changing an earlier result clears the picks that depended on it.
- Round robin uses the circle method, handles odd counts with a rest round, and ranks by points, goal difference, then goals for.
- No dependencies, no build step.

## Run

```
npm start      # http://localhost:8829
npm test       # 18 tests, node:test
```

Logic is in `src/bracket.js`. MIT licensed.
