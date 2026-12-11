An A/B test quietly assumes that **each user's result depends only on their own group**. **Interference** is when that fails: what happens to treated users spills over onto control users. Then the control group no longer shows "the world without the change", and the measured effect is wrong.

Why care: "when does user-level randomisation break?" is a standard senior experimentation question, especially for social apps, marketplaces and anything with shared resources.

**A social example** (illustrative numbers). A messaging app tests a feature that makes sharing easier. Users normally send 10 messages a day.
- A treated user sends 4 more.
- Anyone with a treated friend also gets 2 more, from the extra messages they receive and reply to.

Randomise **by user**, and every friend group ends up mixed. Treated users show 16 (10 + 4 own + 2 from treated friends). But control users have treated friends too, so they show 12, not 10. The test reports **+4**. Launched to everyone, the real effect is 16 against 10: **+6**. The test underestimated it because the control group was **contaminated**.

Interference can also push the other way. In a ride-sharing marketplace, treated riders who book faster take drivers away from control riders. Control looks worse than it would without the test, so the effect looks **bigger** than it really is.

**The fixes.**
- **Cluster randomisation.** Assign whole clusters, groups of users who mostly interact with each other, to one side: friend communities, cities, schools. Spillover then stays inside a cluster. In the example, treated clusters show 16 and control clusters 10, the true +6.
- **Switchback tests.** When everyone shares one resource, like all riders and drivers in a city, alternate the **whole market** between A and B in time blocks, for example every hour, and compare the blocks.

**The cost.** Your sample is now the number of clusters or time blocks, not users. Sixty cities are far fewer units than a million users, so results are noisier and need longer tests or more clusters. Clusters are rarely perfectly separate, so choose ones with few links between them.

> "User-level A/B tests assume no interference. When treated users affect control users, through social ties or shared supply, the control is contaminated and the estimate is biased. Randomise by cluster or use switchback tests, accepting fewer units and less statistical power."
