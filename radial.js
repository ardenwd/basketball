var radial = d3.select("#radialSVG");
var gWidth = +radial.attr("width");
var gHeight = +radial.attr("height");
var gMargin = 40;
var innerRadius = gWidth / 5;
var outerRadius = gWidth / 2 - gMargin;

Promise.all([
  d3.csv("points.csv", (d) => ({
    year: +d.year,
    points_avg: +d.points_avg,
    FG: +d.FG * 2,
    IIIP: +d["3P"] * 3,
  })),
  d3.csv("nba_rule_changes.csv", (d) => ({
    year: +d.year,
    rule: d.rule,
    outcome: d.outcome,
  })),
  d3.csv("basketball_leagues_duration.csv", (d) => ({
    league: d.league,
    start: +d.start,
    end: +d.end,
    duration: +d.duration,
  })),
]).then(([pointsData, ruleData, leagueData]) => {
  // Scales

  //clean data to only include years from 1950 onward
  pointsData = pointsData.filter((d) => d.year >= 1950);
  ruleData = ruleData.filter((d) => d.year >= 1950);
  //if league ended before 1950, remove it
  //if league started after 1950, change start to 1950
  leagueData.forEach((d) => {
    if (d.end < 1950) {
      d.start = 1950;
    }
  });
  leagueData = leagueData.filter((d) => d.end >= 1950);
  console.log(leagueData);

  const radialX = d3
    .scaleLinear()
    .domain([1950, 2025])
    .range([-0.5 * Math.PI, 0.5 * Math.PI]);

  const radialYRungI = d3.scaleRadial(
    [
      100,
      // d3.min(pointsData, (d) => d.points_avg),
      d3.max(pointsData, (d) => d.points_avg),
    ],
    [gWidth / 2 - 2 * gMargin, gWidth / 2 - gMargin]
  );

  //make arc that takes up half the circle

  //arcs for gridlines
  var gridGroup = radial
    .append("g")
    .attr("transform", `translate(${gWidth / 2},${gHeight - gMargin})`);

  gridGroup
    .selectAll("path")
    .data(pointsData)
    .join("path")
    .attr("d", (d, i) => {
      var innerRadius = 0;
      const outerRadius = gWidth / 2 - 2 * gMargin;
      //start at angle 0 and go to half circle
      const startAngle = radialX(d.year);
      const endAngle = radialX(d.year);
      console.log(endAngle);
      return d3.arc()({
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
      });
    })
    .attr("fill", "none")
    .attr("stroke", "#000000ff")
    .attr("opacity", 1)
    .attr("stroke-width", 0.25);

  const ftArea = d3
    .areaRadial()
    .curve(d3.curveNatural)
    .angle((d) => radialX(d.year));

  radial
    .append("path")
    .attr("transform", `translate(${gWidth / 2},${gHeight - gMargin})`)
    // .attr("stroke", "steelblue")
    .attr("fill", "#3fb5c0ff")
    .attr(
      "d",
      ftArea
        .innerRadius(gWidth / 2 - 2 * gMargin)
        .outerRadius((d) => radialYRungI(d.points_avg))(pointsData)
    );
});
